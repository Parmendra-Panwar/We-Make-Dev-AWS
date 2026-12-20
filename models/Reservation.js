import { createModel } from "./baseModel.js";
import { TABLES } from "../config/tables.js";

const model = createModel(TABLES.RESERVATIONS, "reservationId");

export const createReservation = (data) =>
  model.create({
    requestId: data.requestId,
    inventoryId: data.inventoryId,
    quantity: data.quantity,
    expiryTime: data.expiryTime,
    status: "reserved",
    createdAt: new Date().toISOString(),
  });

export const findReservationById = (id) =>
  model.findById(id);

export const findReservationsByRequest = (id) =>
  model.findByIndex("requestId-index", "requestId", id);

export const findReservationsByInventory = (id) =>
  model.findByIndex(
    "inventoryId-status-index",
    "inventoryId",
    id
  );

export const updateReservation = (id, data) =>
  model.update(id, data);
