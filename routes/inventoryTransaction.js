import express from "express";

import { getInventoryTransactions } from "../controller/inventoryTransaction.js";

import { isloggedIn } from "../Validators/isAuthenticated.js";
import wrapAsync from "../utils/wrapAsync.js";

const router = express.Router();

router.get("/", isloggedIn, wrapAsync(getInventoryTransactions));

export default router;
