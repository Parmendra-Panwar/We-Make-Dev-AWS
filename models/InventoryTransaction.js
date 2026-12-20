
import { createModel } from "./baseModel.js";
import { TABLES } from "../config/tables.js";

const model = createModel(
  TABLES.INVENTORY_TRANSACTIONS,
  "transactionId"
);

export const createTransaction = (data) =>
  model.create({
    inventoryId: data.inventoryId,
    transactionType: data.transactionType,
    quantity: data.quantity,
    requestId: data.requestId || null,
    timestamp: new Date().toISOString(),
  });

export const findTransactionById = (id) =>
  model.findById(id);

export const findTransactionsByInventory = (id) =>
  model.findByIndex(
    "inventoryId-timestamp-index",
    "inventoryId",
    id
  );

export const findTransactionsByRequest = (id) =>
  model.findByIndex("requestId-index", "requestId", id);
