
import { randomUUID } from "node:crypto";

import {
  PutCommand,
  TransactWriteCommand,
} from "@aws-sdk/lib-dynamodb";

import connectDB from "../config/db.js";
import { TABLES } from "../config/tables.js";

import {
  createRequest,
  findRequestById,
  findRequestsByVolunteer,
  updateRequest,
} from "../models/Request.js";

import { findInventoryByGrid } from "../models/Inventory.js";

import { findTemporaryInventoryByGrid } from "../models/TemporaryInventory.js";

import {
  generateGridId,
  generateGridRings,
  getCoordinates,
  haversineDistance,
} from "../utils/gridCalculation.js";

const db = connectDB();

const RESERVATION_MINUTES = 30;
const STOCK_BUFFER = 1.3;

const isVolunteer = (req) =>
  req.user?.userType === "volunteer";

const validLocation = (location) => {
  if (!location) return false;

  const { lat, lon } = getCoordinates(location);

  return (
    Number.isFinite(lat) &&
    Number.isFinite(lon) &&
    lat >= -90 &&
    lat <= 90 &&
    lon >= -180 &&
    lon <= 180
  );
};

// SEARCH INVENTORIES USING EXPANDING GRID RINGS
const findNearbyInventories = async (
  location,
  maxDistanceKm,
  requestedQuantity
) => {
  const origin = getCoordinates(location);

  const rings = generateGridRings(
    origin.lat,
    origin.lon,
    maxDistanceKm
  );

  const inventoriesMap = new Map();

  for (const ring of rings) {
    // Search permanent and temporary inventory
    // in parallel for each ring.

    const results = await Promise.all(
      ring.map(async (gridId) => {
        const [permanent, temporary] = await Promise.all([
          findInventoryByGrid(gridId),
          findTemporaryInventoryByGrid(gridId),
        ]);

        return { permanent, temporary };
      })
    );

    for (const result of results) {
      for (const item of result.permanent) {
        if (
          !Number.isFinite(item.availableStock) ||
          item.availableStock <= 0
        ) continue;

        const id = item.inventoryId;

        inventoriesMap.set(`permanent:${id}`, {
          inventoryId: id,
          inventoryType: "permanent",
          availableStock: item.availableStock,
          location: item.location,
        });
      }

      for (const item of result.temporary) {
        if (
          item.status !== "available" ||
          item.expiryDate <= new Date().toISOString() ||
          !Number.isFinite(item.availableStock) ||
          item.availableStock <= 0
        ) continue;

        const id = item.temporaryInventoryId;

        inventoriesMap.set(`temporary:${id}`, {
          inventoryId: id,
          inventoryType: "temporary",
          availableStock: item.availableStock,
          location: item.location,
        });
      }
    }

    // Filter by actual physical distance.
    const eligible = [];

    for (const item of inventoriesMap.values()) {
      if (!validLocation(item.location)) continue;

      const distance = haversineDistance(
        origin,
        getCoordinates(item.location)
      );

      if (distance <= maxDistanceKm) {
        eligible.push({
          ...item,
          distanceKm: distance,
        });
      }
    }

    const availableStock = eligible.reduce(
      (sum, item) => sum + item.availableStock,
      0
    );

    // Stop searching when we have enough buffer.
    if (
      availableStock >= requestedQuantity * STOCK_BUFFER
    ) {
      break;
    }
  }

  return [...inventoriesMap.values()]
    .map((item) => ({
      ...item,
      distanceKm: haversineDistance(
        origin,
        getCoordinates(item.location)
      ),
    }))
    .filter(
      (item) =>
        item.distanceKm <= maxDistanceKm &&
        item.availableStock > 0
    )
    .sort(
      (a, b) =>
        a.distanceKm - b.distanceKm ||
        b.availableStock - a.availableStock
    );
};

// ATOMIC STOCK RESERVATION
const reserveInventoryStock = async ({
  requestId,
  inventory,
  quantity,
}) => {
  const reservationId = randomUUID();
  const transactionId = randomUUID();

  const now = new Date();
  const timestamp = now.toISOString();

  const expiryTime = new Date(
    now.getTime() + RESERVATION_MINUTES * 60 * 1000
  ).toISOString();

  const tableName =
    inventory.inventoryType === "permanent"
      ? TABLES.INVENTORY
      : TABLES.TEMPORARY_INVENTORY;

  const primaryKey =
    inventory.inventoryType === "permanent"
      ? "inventoryId"
      : "temporaryInventoryId";

  const inventoryUpdate = {
    TableName: tableName,

    Key: {
      [primaryKey]: inventory.inventoryId,
    },

    UpdateExpression: `
      SET availableStock = availableStock - :quantity,
          reservedStock = reservedStock + :quantity
    `,

    ConditionExpression:
      inventory.inventoryType === "temporary"
        ? `
          availableStock >= :quantity
          AND reservedStock >= :zero
          AND #status = :available
          AND expiryDate > :now
        `
        : `
          availableStock >= :quantity
          AND reservedStock >= :zero
        `,

    ExpressionAttributeNames:
      inventory.inventoryType === "temporary"
        ? { "#status": "status" }
        : undefined,

    ExpressionAttributeValues: {
      ":quantity": quantity,
      ":zero": 0,
      ...(inventory.inventoryType === "temporary"
        ? {
            ":available": "available",
            ":now": timestamp,
          }
        : {}),
    },
  };

  const reservation = {
    reservationId,
    requestId,
    inventoryId: inventory.inventoryId,
    inventoryType: inventory.inventoryType,
    quantity,
    expiryTime,
    status: "reserved",
    createdAt: timestamp,
  };

  const transaction = {
    transactionId,
    inventoryId: inventory.inventoryId,
    inventoryType: inventory.inventoryType,
    transactionType: "STOCK_RESERVED",
    quantity,
    requestId,
    reservationId,
    timestamp,
  };

  await db.send(
    new TransactWriteCommand({
      TransactItems: [
        {
          Update: inventoryUpdate,
        },
        {
          Put: {
            TableName: TABLES.RESERVATIONS,
            Item: reservation,
            ConditionExpression:
              "attribute_not_exists(reservationId)",
          },
        },
        {
          Update: {
            TableName: TABLES.REQUESTS,
            Key: { requestId },

            UpdateExpression: `
              SET reservedQuantity = reservedQuantity + :quantity,
                  updatedAt = :now
            `,

            ConditionExpression: `
              #status = :searching
              AND reservedQuantity <= :maxReserved
            `,

            ExpressionAttributeNames: {
              "#status": "status",
            },

            ExpressionAttributeValues: {
              ":quantity": quantity,
              ":now": timestamp,
              ":searching": "searching",
              ":maxReserved":
                inventory.requestedQuantity -
                inventory.fulfilledQuantity -
                quantity,
            },
          },
        },
        {
          Put: {
            TableName: TABLES.INVENTORY_TRANSACTIONS,
            Item: transaction,
            ConditionExpression:
              "attribute_not_exists(transactionId)",
          },
        },
      ],
    })
  );

  return reservation;
};

// CREATE REQUEST
export const createVolunteerRequest = async (req, res) => {
  if (!isVolunteer(req)) {
    return res.status(403).json({
      success: false,
      message: "Only volunteers can create requests.",
    });
  }

  const {
    requestedQuantity,
    location,
    maxDistanceKm,
  } = req.body;

  if (
    !Number.isSafeInteger(requestedQuantity) ||
    requestedQuantity <= 0
  ) {
    return res.status(400).json({
      success: false,
      message: "Invalid requested quantity.",
    });
  }

  if (!validLocation(location)) {
    return res.status(400).json({
      success: false,
      message: "Valid latitude and longitude are required.",
    });
  }

  if (
    !Number.isFinite(maxDistanceKm) ||
    maxDistanceKm <= 0 ||
    maxDistanceKm > 500
  ) {
    return res.status(400).json({
      success: false,
      message: "Distance must be between 1 and 500 km.",
    });
  }

  const normalizedLocation = getCoordinates(location);

  const request = await createRequest({
    volunteerId: req.user.volunteerId,
    requestedQuantity,
    location: normalizedLocation,
    gridId: generateGridId(
      normalizedLocation.lat,
      normalizedLocation.lon
    ),
    maxDistanceKm,
  });

  const reservations = [];

  try {
    const nearbyInventories = await findNearbyInventories(
      normalizedLocation,
      maxDistanceKm,
      requestedQuantity
    );

    let remainingQuantity = requestedQuantity;

    for (const inventory of nearbyInventories) {
      if (remainingQuantity <= 0) break;

      const quantity = Math.min(
        remainingQuantity,
        inventory.availableStock
      );

      // Pass request quantity limits to the reservation function.
      try {
        const reservation = await reserveInventoryStock({
          requestId: request.requestId,
          inventory: {
            ...inventory,
            requestedQuantity,
            fulfilledQuantity: 0,
          },
          quantity,
        });

        reservations.push(reservation);
        remainingQuantity -= quantity;

      } catch (error) {
        // Another request may have reserved the stock.
        // Skip this inventory and try the next one.
        if (
          error.name === "TransactionCanceledException" ||
          error.name === "ConditionalCheckFailedException"
        ) {
          continue;
        }

        throw error;
      }
    }

    const reservedQuantity =
      requestedQuantity - remainingQuantity;

    const status =
      remainingQuantity === 0
        ? "reserved"
        : reservedQuantity > 0
          ? "partially_reserved"
          : "unfulfilled";

    const updatedRequest = await updateRequest(
      request.requestId,
      {
        reservedQuantity,
        status,
        updatedAt: new Date().toISOString(),
      }
    );

    return res.status(201).json({
      success: true,
      message: "Request processed successfully.",
      request: updatedRequest,
      reservations,
      allocation: {
        requestedQuantity,
        reservedQuantity,
        remainingQuantity,
      },
    });

  } catch (error) {
    // Preserve any successful reservations.
    // Do not reset stock or delete the request here.
    throw error;
  }
};

// GET SINGLE REQUEST
export const getVolunteerRequest = async (req, res) => {
  if (!isVolunteer(req)) {
    return res.status(403).json({
      success: false,
      message: "Only volunteers can access requests.",
    });
  }

  const request = await findRequestById(req.params.id);

  if (!request) {
    return res.status(404).json({
      success: false,
      message: "Request not found.",
    });
  }

  if (request.volunteerId !== req.user.volunteerId) {
    return res.status(403).json({
      success: false,
      message: "You cannot access this request.",
    });
  }

  res.status(200).json({
    success: true,
    request,
  });
};

// GET VOLUNTEER REQUEST HISTORY
export const getMyRequests = async (req, res) => {
  if (!isVolunteer(req)) {
    return res.status(403).json({
      success: false,
      message: "Only volunteers can access requests.",
    });
  }

  const requests = await findRequestsByVolunteer(
    req.user.volunteerId
  );

  res.status(200).json({
    success: true,
    count: requests.length,
    requests,
  });
};