import express from "express";
const router = express.Router();

import * as temporaryInventoryController from "../controller/temporaryInventory.js";
import { isloggedIn } from "../Validators/isAuthenticated.js";
import wrapAsync from "../utils/wrapAsync.js";

router.post("/", isloggedIn, wrapAsync(temporaryInventoryController.create));

router.patch("/:id", isloggedIn, wrapAsync(temporaryInventoryController.update));

router.delete("/:id", isloggedIn, wrapAsync(temporaryInventoryController.deleteTemporaryInventory));

export default router;
