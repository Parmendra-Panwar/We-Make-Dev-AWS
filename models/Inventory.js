import { createModel } from "./baseModel.js";
import { TABLES } from "../config/tables.js";
import { hashPassword } from "../utils/password.js";

const model = createModel(TABLES.INVENTORY, "inventoryId");

export const createInventory = async (data) => {
  const passwordHash = await hashPassword(data.password);

  return model.create({
    ownerId: data.ownerId,
    name: data.name,
    email: data.email.toLowerCase(),
    passwordHash,
    location: data.location,
    gridId: data.gridId,
    totalStock: data.totalStock || 0,
    availableStock: data.availableStock ?? data.totalStock ?? 0,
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
