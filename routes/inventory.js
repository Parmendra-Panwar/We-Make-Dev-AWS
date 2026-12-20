import express from "express";
const router = express.Router();
import * as inventoryController from "../controller/inventory.js";

import { isloggedIn } from "../Validators/isAuthenticated.js";
import wrapAsync from "../utils/wrapAsync.js";

router.post("/", isloggedIn, wrapAsync(inventoryController.createInventory));

export default router;