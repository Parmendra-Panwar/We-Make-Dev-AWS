import { createModel } from "./baseModel.js";
import { TABLES } from "../config/tables.js";

const model = createModel(
  TABLES.TEMPORARY_INVENTORY,
  "temporaryInventoryId"
);

export const createTemporaryInventory = (data) =>
  model.create({
    volunteerId: data.volunteerId,
    quantity: data.quantity,
    availableStock: data.quantity,
    reservedStock: 0,
    location: data.location,
    gridId: data.gridId,
    expiryDate: data.expiryDate,
    status: "available",
  });

export const findTemporaryInventoryById = (id) =>
  model.findById(id);

export const findTemporaryInventoryByGrid = (gridId) =>
  model.findByIndex("gridId-index", "gridId", gridId);

export const findTemporaryInventoryByVolunteer = (id) =>
  model.findByIndex("volunteerId-index", "volunteerId", id);

export const updateTemporaryInventory = (id, data) =>
  model.update(id, data);
