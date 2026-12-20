
import { randomUUID } from "node:crypto";

import {
  TransactWriteCommand,
} from "@aws-sdk/lib-dynamodb";

import connectDB from "../config/db.js";
import { TABLES } from "../config/tables.js";

import {
  findReservationById,
  findReservationsByRequest,
  findReservationsByInventory,
} from "../models/Reservation.js";

import {
  findRequestById,
} from "../models/Request.js";

import {
  findTemporaryInventoryByVolunteer,
} from "../models/TemporaryInventory.js";

const db = connectDB();

// AUTHORIZATION
const canManageReservation = (
  user,
  reservation
) => {
  if (reservation.inventoryType === "permanent") {
    return (
      user.userType === "inventory" &&
      user.inventoryId === reservation.inventoryId
    );
  }

  return (
    user.userType === "volunteer" &&
    user.volunteerId === reservation.inventoryIdOwner
  );
};

// GET INCOMING RESERVATIONS FOR INVENTORY OR TEMPORARY INVENTORY OWNER
export const getIncomingReservations = async (req, res) => {
  let reservations = [];

  if (req.user.userType === "inventory") {
    reservations = await findReservationsByInventory(req.user.inventoryId);
  } else if (req.user.userType === "volunteer") {
    const tempInventories = await findTemporaryInventoryByVolunteer(
      req.user.volunteerId
    );
    const lists = await Promise.all(
      (tempInventories || []).map((inv) =>
        findReservationsByInventory(inv.temporaryInventoryId)
      )
    );
    reservations = lists.flat();
  } else {
    return res.status(403).json({
      success: false,
      message: "Unauthorized access.",
    });
  }

  reservations.sort(
    (a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
  );

  res.status(200).json({
    success: true,
    count: reservations.length,
    reservations,
  });
};

// GET RESERVATIONS OF A REQUEST
export const getRequestReservations = async (req, res) => {
  if (req.user.userType !== "volunteer") {
    return res.status(403).json({
      success: false,
      message: "Only volunteers can view request reservations.",
    });
  }

  const request = await findRequestById(
    req.params.requestId
  );

  if (!request) {
    return res.status(404).json({
      success: false,
      message: "Request not found.",
    });
  }

  if (request.volunteerId !== req.user.volunteerId) {
    return res.status(403).json({
      success: false,
      message: "Unauthorized access.",
    });
  }

  const reservations = await findReservationsByRequest(
    request.requestId
  );

  res.status(200).json({
    success: true,
    count: reservations.length,
    reservations,
  });
};

// FULFIL RESERVATION
export const fulfillReservation = async (req, res) => {
  const { id } = req.params;

  const reservation = await findReservationById(id);

  if (!reservation) {
    return res.status(404).json({
      success: false,
      message: "Reservation not found.",
    });
  }

  if (reservation.status !== "reserved") {
    return res.status(409).json({
      success: false,
      message: "Reservation is not active.",
    });
  }

  const request = await findRequestById(
    reservation.requestId
  );

  if (!request) {
    return res.status(404).json({
      success: false,
      message: "Associated request not found.",
    });
  }

  // Only the source inventory owner can confirm handover.
  let authorized = false;

  if (reservation.inventoryType === "permanent") {
    authorized =
      req.user.userType === "inventory" &&
      req.user.inventoryId === reservation.inventoryId;
  } else {
    // Temporary inventory belongs to the volunteer
    // who listed the stock.
    const { findTemporaryInventoryById } =
      await import("../models/TemporaryInventory.js");

    const temporaryInventory =
      await findTemporaryInventoryById(
        reservation.inventoryId
      );

    authorized =
      req.user.userType === "volunteer" &&
      temporaryInventory &&
      temporaryInventory.volunteerId === req.user.volunteerId;
  }

  if (!authorized) {
    return res.status(403).json({
      success: false,
      message: "You cannot fulfil this reservation.",
    });
  }

  const now = new Date();
  const timestamp = now.toISOString();

  if (reservation.expiryTime <= timestamp) {
    return res.status(409).json({
      success: false,
      message: "Reservation expired. Release it first.",
    });
  }

  const quantity = reservation.quantity;

  const oldReserved = request.reservedQuantity ?? 0;
  const oldFulfilled = request.fulfilledQuantity ?? 0;

  if (oldReserved < quantity) {
    return res.status(409).json({
      success: false,
      message: "Request reservation quantity is inconsistent.",
    });
  }

  const newReserved = oldReserved - quantity;
  const newFulfilled = oldFulfilled + quantity;

  const requestStatus =
    newFulfilled >= request.requestedQuantity
      ? "fulfilled"
      : "partially_fulfilled";

  const tableName =
    reservation.inventoryType === "permanent"
      ? TABLES.INVENTORY
      : TABLES.TEMPORARY_INVENTORY;

  const primaryKey =
    reservation.inventoryType === "permanent"
      ? "inventoryId"
      : "temporaryInventoryId";

  const transaction = {
    transactionId: randomUUID(),
    inventoryId: reservation.inventoryId,
    inventoryType: reservation.inventoryType,
    transactionType: "STOCK_FULFILLED",
    quantity,
    requestId: reservation.requestId,
    reservationId: reservation.reservationId,
    timestamp,
  };

  try {
    await db.send(
      new TransactWriteCommand({
        TransactItems: [
          {
            Update: {
              TableName: tableName,
              Key: {
                [primaryKey]: reservation.inventoryId,
              },

              UpdateExpression:
                reservation.inventoryType === "permanent"
                  ? `
                    SET totalStock = totalStock - :quantity,
                        reservedStock = reservedStock - :quantity
                  `
                  : `
                    SET reservedStock = reservedStock - :quantity
                  `,

              ConditionExpression:
                reservation.inventoryType === "permanent"
                  ? `
                    reservedStock >= :quantity
                    AND totalStock >= :quantity
                  `
                  : `
                    reservedStock >= :quantity
                  `,

              ExpressionAttributeValues: {
                ":quantity": quantity,
              },
            },
          },

          {
            Update: {
              TableName: TABLES.RESERVATIONS,
              Key: {
                reservationId: id,
              },

              UpdateExpression: `
                SET #status = :fulfilled,
                    fulfilledAt = :now
              `,

              ConditionExpression: `
                #status = :reserved
                AND expiryTime > :now
              `,

              ExpressionAttributeNames: {
                "#status": "status",
              },

              ExpressionAttributeValues: {
                ":fulfilled": "fulfilled",
                ":reserved": "reserved",
                ":now": timestamp,
              },
            },
          },

          {
            Update: {
              TableName: TABLES.REQUESTS,
              Key: {
                requestId: request.requestId,
              },

              UpdateExpression: `
                SET reservedQuantity = :newReserved,
                    fulfilledQuantity = :newFulfilled,
                    #status = :requestStatus,
                    updatedAt = :now
              `,

              ConditionExpression: `
                reservedQuantity = :oldReserved
                AND fulfilledQuantity = :oldFulfilled
              `,

              ExpressionAttributeNames: {
                "#status": "status",
              },

              ExpressionAttributeValues: {
                ":newReserved": newReserved,
                ":newFulfilled": newFulfilled,
                ":oldReserved": oldReserved,
                ":oldFulfilled": oldFulfilled,
                ":requestStatus": requestStatus,
                ":now": timestamp,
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

    return res.status(200).json({
      success: true,
      message: "Reservation fulfilled successfully.",
      reservationId: id,
      fulfilledQuantity: quantity,
      requestStatus,
    });

  } catch (error) {
    if (error.name === "TransactionCanceledException") {
      return res.status(409).json({
        success: false,
        message: "Reservation changed concurrently. Refresh and try again.",
      });
    }

    throw error;
  }
};

// RELEASE RESERVATION
export const releaseReservation = async (req, res) => {
  const { id } = req.params;

  const reservation = await findReservationById(id);

  if (!reservation) {
    return res.status(404).json({
      success: false,
      message: "Reservation not found.",
    });
  }

  if (reservation.status !== "reserved") {
    return res.status(409).json({
      success: false,
      message: "Reservation is not active.",
    });
  }

  const request = await findRequestById(
    reservation.requestId
  );

  if (!request) {
    return res.status(404).json({
      success: false,
      message: "Associated request not found.",
    });
  }

  // Request owner or source inventory owner can release.
  const isRequestOwner =
    req.user.userType === "volunteer" &&
    req.user.volunteerId === request.volunteerId;

  let isSourceOwner = false;

  if (reservation.inventoryType === "permanent") {
    isSourceOwner =
      req.user.userType === "inventory" &&
      req.user.inventoryId === reservation.inventoryId;
  } else {
    const { findTemporaryInventoryById } =
      await import("../models/TemporaryInventory.js");

    const temporaryInventory =
      await findTemporaryInventoryById(
        reservation.inventoryId
      );

    isSourceOwner =
      req.user.userType === "volunteer" &&
      temporaryInventory &&
      temporaryInventory.volunteerId === req.user.volunteerId;
  }

  if (!isRequestOwner && !isSourceOwner) {
    return res.status(403).json({
      success: false,
      message: "You cannot release this reservation.",
    });
  }

  const timestamp = new Date().toISOString();
  const quantity = reservation.quantity;

  const oldReserved = request.reservedQuantity ?? 0;
  const oldFulfilled = request.fulfilledQuantity ?? 0;

  if (oldReserved < quantity) {
    return res.status(409).json({
      success: false,
      message: "Request reservation quantity is inconsistent.",
    });
  }

  const newReserved = oldReserved - quantity;

  const requestStatus =
    oldFulfilled > 0
      ? "partially_fulfilled"
      : newReserved > 0
        ? "partially_reserved"
        : "unfulfilled";

  const tableName =
    reservation.inventoryType === "permanent"
      ? TABLES.INVENTORY
      : TABLES.TEMPORARY_INVENTORY;

  const primaryKey =
    reservation.inventoryType === "permanent"
      ? "inventoryId"
      : "temporaryInventoryId";

  const transaction = {
    transactionId: randomUUID(),
    inventoryId: reservation.inventoryId,
    inventoryType: reservation.inventoryType,
    transactionType: "STOCK_RELEASED",
    quantity,
    requestId: reservation.requestId,
    reservationId: reservation.reservationId,
    timestamp,
  };

  try {
    await db.send(
      new TransactWriteCommand({
        TransactItems: [
          {
            Update: {
              TableName: tableName,
              Key: {
                [primaryKey]: reservation.inventoryId,
              },

              UpdateExpression: `
                SET availableStock = availableStock + :quantity,
                    reservedStock = reservedStock - :quantity
              `,

              ConditionExpression:
                "reservedStock >= :quantity",

              ExpressionAttributeValues: {
                ":quantity": quantity,
              },
            },
          },

          {
            Update: {
              TableName: TABLES.RESERVATIONS,
              Key: {
                reservationId: id,
              },

              UpdateExpression: `
                SET #status = :released,
                    releasedAt = :now
              `,

              ConditionExpression:
                "#status = :reserved",

              ExpressionAttributeNames: {
                "#status": "status",
              },

              ExpressionAttributeValues: {
                ":released": "released",
                ":reserved": "reserved",
                ":now": timestamp,
              },
            },
          },

          {
            Update: {
              TableName: TABLES.REQUESTS,
              Key: {
                requestId: request.requestId,
              },

              UpdateExpression: `
                SET reservedQuantity = :newReserved,
                    #status = :requestStatus,
                    updatedAt = :now
              `,

              ConditionExpression: `
                reservedQuantity = :oldReserved
                AND fulfilledQuantity = :oldFulfilled
              `,

              ExpressionAttributeNames: {
                "#status": "status",
              },

              ExpressionAttributeValues: {
                ":newReserved": newReserved,
                ":oldReserved": oldReserved,
                ":oldFulfilled": oldFulfilled,
                ":requestStatus": requestStatus,
                ":now": timestamp,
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

    return res.status(200).json({
      success: true,
      message: "Reservation released successfully.",
      reservationId: id,
      releasedQuantity: quantity,
      requestStatus,
    });

  } catch (error) {
    if (error.name === "TransactionCanceledException") {
      return res.status(409).json({
        success: false,
        message: "Reservation changed concurrently. Refresh and try again.",
      });
    }

    throw error;
  }
};
