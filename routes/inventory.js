import express from "express";
const router = express.Router();
import * as inventoryController from "../controller/inventory.js";

router.route("/").post(inventoryController.createInventory)

export default router;