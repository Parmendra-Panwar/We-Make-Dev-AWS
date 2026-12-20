import { createModel } from "./baseModel.js";
import { TABLES } from "../config/tables.js";
import { hashPassword } from "../utils/password.js";

const model = createModel(TABLES.VOLUNTEERS, "volunteerId");

export const createVolunteer = async (data) => {
  const passwordHash = await hashPassword(data.password);

  return model.create({
    name: data.name,
    email: data.email.toLowerCase(),
    contact: data.contact,
    passwordHash,
    location: data.location,
    gridId: data.gridId,
    verificationStatus: "pending",
  });
};

export const findVolunteerById = (id) => model.findById(id);

export const findVolunteerByEmail = async (email) => {
  const result = await model.findByIndex(
    "email-index",
    "email",
    email.toLowerCase()
  );
  return result[0] || null;
};

export const updateVolunteer = (id, data) =>
  model.update(id, data);
