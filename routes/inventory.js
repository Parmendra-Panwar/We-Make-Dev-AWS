
import express from "express";

import { getMyInventory, updateStock } from "../controller/inventory.js";

import { isloggedIn } from "../middlewares/isLoggedIn.js";
import { wrapAsync } from "../utils/wrapAsync.js";

const router = express.Router();

router.use(isloggedIn);

router.get("/me", wrapAsync(getMyInventory));

router.patch("/stock", wrapAsync(updateStock));

export default router;