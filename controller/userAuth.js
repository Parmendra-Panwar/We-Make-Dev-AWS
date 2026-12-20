import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

import {
  createVolunteer,
  findVolunteerByEmail,
  findVolunteerById,
  updateVolunteer,
} from "../models/Volunteer.js";

import {
  createInventory,
  findInventoryByEmail,
  findInventoryById,
  updateInventory,
} from "../models/Inventory.js";

import { ExpressError } from "../utils/ExpressError.js";
import calculateGridId from "../utils/calculateGridId.js";


const getModel = (type) => {
  if (type === "volunteer") {
    return {
      create: createVolunteer,
      findByEmail: findVolunteerByEmail,
      findById: findVolunteerById,
      update: updateVolunteer,
    };
  }

  if (type === "inventory") {
    return {
      create: createInventory,
      findByEmail: findInventoryByEmail,
      findById: findInventoryById,
      update: updateInventory,
    };
  }

  throw new ExpressError(400, "Invalid account type");
};

const generateToken = (id, accountType) =>
  jwt.sign(
    { id, accountType },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );

// POST /signup
export const signup = async (req, res) => {
  const { accountType, email, password, name, location, contact } = req.body;

  if (!accountType || !email || !password || !name) {
    throw new ExpressError(400, "Required fields are missing");
  }

  if (accountType === "volunteer" && !contact) {
    throw new ExpressError(400, "Contact is required for volunteer signup");
  }

  if (!["volunteer", "inventory"].includes(accountType)) {
    throw new ExpressError(400, "Invalid account type");
  }

  if (password.length < 8) {
    throw new ExpressError(400, "Password must be at least 8 characters");
  }

  if (
    !location ||
    typeof location.lat !== "number" ||
    typeof location.lon !== "number" ||
    location.lat < -90 || location.lat > 90 ||
    location.lon < -180 || location.lon > 180
  ) {
    throw new ExpressError(400, "Valid location (lat, lon) is required");
  }

  const model = getModel(accountType);

  const existingUser = await model.findByEmail(email);

  if (existingUser) {
    throw new ExpressError(409, "Email already registered");
  }

  const gridId = calculateGridId(location.lat, location.lon);

  const user = await model.create({
    ...req.body,
    email: email.trim().toLowerCase(),
    gridId,
  });

  const id = user.volunteerId || user.inventoryId;

  const token = generateToken(id, accountType);

  res.status(201).json({
    success: true,
    message: "Account created successfully",
    token,
    user: {
      id,
      email: user.email,
      accountType,
      verificationStatus: user.verificationStatus,
    },
  });
};

// POST /login
export const login = async (req, res) => {
  const { email, password, accountType } = req.body;

  if (!email || !password || !accountType) {
    throw new ExpressError(400, "Email, password and accountType required");
  }

  const model = getModel(accountType);
  const user = await model.findByEmail(email.trim().toLowerCase());

  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    throw new ExpressError(401, "Invalid email or password");
  }

  const id = user.volunteerId || user.inventoryId;

  const token = generateToken(id, accountType);

  res.json({
    success: true,
    token,
    user: {
      id,
      email: user.email,
      accountType,
      verificationStatus: user.verificationStatus || "verified",
    },
  });
};

// PUT /profile
export const updateProfile = async (req, res) => {
  const { id, accountType } = req.user;

  const model = getModel(accountType);

  const allowedFields = accountType === "volunteer"
    ? ["name", "contact", "location"]
    : ["name", "location"];

  const updates = {};

  allowedFields.forEach((field) => {
    if (req.body[field] !== undefined) {
      updates[field] = req.body[field];
    }
  });

  if (updates.location) {
    const { lat, lon } = updates.location;

    if (
      typeof lat !== "number" ||
      typeof lon !== "number" ||
      lat < -90 || lat > 90 ||
      lon < -180 || lon > 180
    ) {
      throw new ExpressError(400, "Invalid location");
    }

    updates.gridId = calculateGridId(lat, lon);
  }

  if (!Object.keys(updates).length) {
    throw new ExpressError(400, "No valid profile fields provided");
  }

  const user = await model.update(id, updates);
  const { passwordHash, ...safeUser } = user;

  res.json({
    success: true,
    message: "Profile updated",
    user: safeUser,
  });
};

// PUT /password
export const updatePassword = async (req, res) => {
  const { id, accountType } = req.user;
  const { currentPassword, newPassword } = req.body;

  if (!currentPassword || !newPassword || newPassword.length < 8) {
    throw new ExpressError(400, "Valid current and new passwords required");
  }

  const model = getModel(accountType);
  const user = await model.findById(id);

  if (!user || !(await bcrypt.compare(currentPassword, user.passwordHash))) {
    throw new ExpressError(401, "Current password is incorrect");
  }

  const passwordHash = await bcrypt.hash(newPassword, 12);

  await model.update(id, { passwordHash });

  res.json({
    success: true,
    message: "Password updated successfully",
  });
};
