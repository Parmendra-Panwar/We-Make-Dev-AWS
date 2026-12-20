
import jwt from "jsonwebtoken";
import { findVolunteerById } from "../models/Volunteer.js";
import { findInventoryById } from "../models/Inventory.js";

export const isloggedIn = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader?.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Access denied. Token not provided.",
      });
    }

    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const { id, accountType } = decoded;

    if (!id || !["volunteer", "inventory"].includes(accountType)) {
      return res.status(401).json({
        success: false,
        message: "Invalid authentication token.",
      });
    }

    let user;

    if (accountType === "volunteer") {
      user = await findVolunteerById(id);
    } else {
      user = await findInventoryById(id);
    }

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    req.user = { ...user, id, accountType, userType: accountType };

    next();
  } catch (error) {
    if (error.name === "TokenExpiredError" ||
        error.name === "JsonWebTokenError") {
      return res.status(401).json({
        success: false,
        message: "Invalid or expired token.",
      });
    }

    next(error);
  }
};
