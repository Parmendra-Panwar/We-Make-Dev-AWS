import { createModel } from "./baseModel.js";
import { TABLES } from "../config/tables.js";

const model = createModel(TABLES.REQUESTS, "requestId");

export const createRequest = (data) =>
  model.create({
    volunteerId: data.volunteerId,
    requestedQuantity: data.requestedQuantity,
    fulfilledQuantity: 0,
    reservedQuantity: 0,
    location: data.location,
    gridId: data.gridId,
    status: "searching",
    maxDistanceKm: data.maxDistanceKm,
    createdAt: new Date().toISOString(),
  });

export const findRequestById = (id) => model.findById(id);

export const findRequestsByVolunteer = (id) =>
  model.findByIndex(
    "volunteerId-createdAt-index",
    "volunteerId",
    id
  );

export const updateRequest = (id, data) =>
  model.update(id, data);
