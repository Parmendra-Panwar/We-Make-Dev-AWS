import { createModel } from "./baseModel.js";
import { TABLES } from "../config/tables.js";
import { hashPassword } from "../utils/password.js";
import { randomUUID } from "node:crypto";
import { TransactWriteCommand } from "@aws-sdk/lib-dynamodb";
import connectDB from "../config/db.js";

const db = connectDB();
const model = createModel(TABLES.INVENTORY, "inventoryId");

export const createInventory = async (data) => {
  const passwordHash = await hashPassword(data.password);

  return model.create({
    ownerId: data.ownerId || randomUUID(),
    name: data.name,
    email: data.email.toLowerCase(),
    passwordHash,
    location: data.location,
    gridId: data.gridId,
    totalStock: data.totalStock || 0,
    availableStock: data.availableStock ?? data.totalStock ?? 0,
    reservedStock: 0,
  });
};

export const findInventoryById = (id) => model.findById(id);

export const findInventoryByEmail = async (email) => {
  const result = await model.findByIndex(
    "email-index",
    "email",
    email.toLowerCase()
  );
  return result[0] || null;
};

export const findInventoryByGrid = (gridId) =>
  model.findByIndex("gridId-index", "gridId", gridId);

export const updateInventory = (id, data) =>
  model.update(id, data);

export const adjustInventoryStock = async ({
  inventoryId,
  quantity,
  transactionType,
}) => {
  const transactionId = randomUUID();
  const timestamp = new Date().toISOString();

  const isAddition = transactionType === "STOCK_ADDED";

  if (!isAddition && transactionType !== "STOCK_REMOVED") {
    throw new Error("Invalid transaction type");
  }

  const stockChange = isAddition ? quantity : -quantity;

  const transaction = {
    transactionId,
    inventoryId,
    transactionType,
    quantity,
    requestId: null,
    timestamp,
  };

  await db.send(
    new TransactWriteCommand({
      TransactItems: [
        {
          Update: {
            TableName: TABLES.INVENTORY,
            Key: { inventoryId },

            UpdateExpression: `
              SET totalStock = totalStock + :change,
                  availableStock = availableStock + :change
            `,

            ConditionExpression: `
              attribute_exists(inventoryId)
              AND availableStock >= :zero
              AND totalStock >= :zero
              AND availableStock <= totalStock
              AND availableStock + :change >= :zero
              AND totalStock + :change >= :zero
            `,

            ExpressionAttributeValues: {
              ":change": stockChange,
              ":zero": 0,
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

  return transaction;
};
