
import cron from "node-cron";

import {
  ScanCommand,
  DeleteCommand,
} from "@aws-sdk/lib-dynamodb";

import { TABLES } from "../config/tables.js";
import connectDB from "../config/db.js";

const db = connectDB();

import {
  createTemporaryInventory,
  findTemporaryInventoryById,
  updateTemporaryInventory,
} from "../models/TemporaryInventory.js";

import { findVolunteerById } from "../models/Volunteer.js";
import { ExpressError } from "../utils/ExpressError.js";
import calculateGridId from "../utils/calculateGridId.js"
import validateLocation from "../utils/validateLocation.js"

async function verifyVolunteer(id) {
  const volunteer = await findVolunteerById(id);

  if (!volunteer) {
    throw new ExpressError(404, "Volunteer not found");
  }

  if (volunteer.verificationStatus !== "verified") {
    throw new ExpressError(403, "Your account is not verified yet");
  }
}

// POST /
export const create = async (req, res) => {
  if (req.user.accountType !== "volunteer") {
    throw new ExpressError(403, "Only volunteers can list temporary inventory");
  }

  const { id } = req.user;
  const { quantity, location, expiryDate } = req.body;

  await verifyVolunteer(id);

  validateLocation(location);

  if (!Number.isInteger(quantity) || quantity <= 0) {
    throw new ExpressError(400, "Quantity must be a positive integer");
  }

  const expiry = new Date(expiryDate);

  if (!expiryDate || Number.isNaN(expiry.getTime()) || expiry <= new Date()) {
    throw new ExpressError(400, "Expiry date must be in the future");
  }

  const listing = await createTemporaryInventory({
    volunteerId: id,
    quantity,
    location,
    gridId: calculateGridId(location.lat, location.lon),
    expiryDate: expiry.toISOString(),
  });

  res.status(201).json({
    success: true,
    message: "Temporary inventory listed successfully",
    listing,
  });
};

// PATCH /:id
export const update = async (req, res) => {
  if (req.user.accountType !== "volunteer") {
    throw new ExpressError(403, "Only volunteers can update listings");
  }

  const { id: volunteerId } = req.user;
  const { id } = req.params;

  const listing = await findTemporaryInventoryById(id);

  if (!listing) {
    throw new ExpressError(404, "Temporary inventory not found");
  }

  if (listing.volunteerId !== volunteerId) {
    throw new ExpressError(403, "You cannot update someone else's listing");
  }

  if (
    listing.status !== "available" ||
    new Date(listing.expiryDate) <= new Date()
  ) {
    throw new ExpressError(400, "This listing is no longer editable");
  }

  const updates = {};

  if (req.body.location !== undefined) {
    validateLocation(req.body.location);

    updates.location = req.body.location;
    updates.gridId = calculateGridId(
      req.body.location.lat,
      req.body.location.lon
    );
  }

  if (req.body.expiryDate !== undefined) {
    const expiry = new Date(req.body.expiryDate);

    if (Number.isNaN(expiry.getTime()) || expiry <= new Date()) {
      throw new ExpressError(400, "Invalid expiry date");
    }

    updates.expiryDate = expiry.toISOString();
  }

  if (req.body.quantity !== undefined) {
    const quantity = req.body.quantity;

    if (!Number.isInteger(quantity) || quantity <= 0) {
      throw new ExpressError(400, "Invalid quantity");
    }

    if ((listing.reservedStock || 0) > 0) {
      throw new ExpressError(400, "Cannot change quantity while stock is reserved");
    }

    updates.quantity = quantity;
    updates.availableStock = quantity;
  }

  if (!Object.keys(updates).length) {
    throw new ExpressError(400, "No valid fields to update");
  }

  const updated = await updateTemporaryInventory(id, updates);

  res.json({
    success: true,
    message: "Temporary inventory updated",
    listing: updated,
  });
};

// DELETE /:id
export const deleteTemporaryInventory = async (req, res) => {
  const { id } = req.params;

  // Only volunteers can delete their listings
  if (req.user.userType !== "volunteer") {
    return res.status(403).json({
      success: false,
      message: "Only volunteers can delete temporary inventory.",
    });
  }

  const inventory = await findTemporaryInventoryById(id);

  if (!inventory) {
    return res.status(404).json({
      success: false,
      message: "Temporary inventory not found.",
    });
  }

  // Ownership verification
  if (inventory.volunteerId !== req.user.volunteerId) {
    return res.status(403).json({
      success: false,
      message: "You cannot delete another volunteer's inventory.",
    });
  }

  if (inventory.status === "deleted") {
    return res.status(400).json({
      success: false,
      message: "Inventory already deleted.",
    });
  }

  // Prevent deletion while stock is reserved
  if ((inventory.reservedStock || 0) > 0) {
    return res.status(409).json({
      success: false,
      message: "Inventory has active reservations. Cancel or release them first.",
    });
  }

  await updateTemporaryInventory(id, {
    status: "deleted",
    availableStock: 0,
    deletedAt: new Date().toISOString(),
  });

  return res.status(200).json({
    success: true,
    message: "Temporary inventory deleted successfully.",
  });
};

// Daily cleanup: 2 AM Indian Standard Time
export const startTemporaryInventoryCleanup = () => {
  cron.schedule(
    "0 2 * * *",
    async () => {
      console.log("Starting temporary inventory cleanup...");

      let lastKey;

      try {
        do {
          const result = await db.send(new ScanCommand({
            TableName: TABLES.TEMPORARY_INVENTORY,
            FilterExpression: "#status = :status AND expiryDate <= :now",
            ExpressionAttributeNames: {
              "#status": "status",
            },
            ExpressionAttributeValues: {
              ":status": "available",
              ":now": new Date().toISOString(),
            },
            ExclusiveStartKey: lastKey,
          }));

          for (const item of result.Items || []) {
            try {
              await db.send(new DeleteCommand({
                TableName: TABLES.TEMPORARY_INVENTORY,
                Key: {
                  temporaryInventoryId: item.temporaryInventoryId,
                },
                ConditionExpression:
                  "#status = :status AND expiryDate <= :now AND (attribute_not_exists(reservedStock) OR reservedStock = :zero)",
                ExpressionAttributeNames: {
                  "#status": "status",
                },
                ExpressionAttributeValues: {
                  ":status": "available",
                  ":now": new Date().toISOString(),
                  ":zero": 0,
                },
              }));

              console.log(
                `Deleted expired listing: ${item.temporaryInventoryId}`
              );
            } catch (error) {
              if (error.name !== "ConditionalCheckFailedException") {
                console.error("Listing cleanup error:", error);
              }
            }
          }

          lastKey = result.LastEvaluatedKey;
        } while (lastKey);

        console.log("Temporary inventory cleanup completed");
      } catch (error) {
        console.error("Cleanup job failed:", error);
      }
    },
    {
      timezone: "Asia/Kolkata",
    }
  );

  console.log("Temporary inventory cleanup scheduled");
};
