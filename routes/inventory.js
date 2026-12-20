
import express from "express";

import { getMyInventory, updateStock, verifyVolunteerAccount } from "../controller/inventory.js";

import { isloggedIn } from "../Validators/isAuthenticated.js";
import wrapAsync from "../utils/wrapAsync.js";

const router = express.Router();

router.use(isloggedIn);

router.get("/me", wrapAsync(getMyInventory));

router.patch("/stock", wrapAsync(updateStock));

router.patch("/verify-volunteer/:volunteerId", wrapAsync(verifyVolunteerAccount));

export default router;