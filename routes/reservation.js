
import express from "express";

import {
  getRequestReservations,
  fulfillReservation,
  releaseReservation,
} from "../controllers/reservationController.js";

import { isloggedIn } from "../middlewares/isLoggedIn.js";
import { wrapAsync } from "../utils/wrapAsync.js";

const router = express.Router();

router.use(isloggedIn);

router.get("/request/:requestId", wrapAsync(getRequestReservations));

router.patch("/:id/fulfill", wrapAsync(fulfillReservation));

router.patch("/:id/release", wrapAsync(releaseReservation));

export default router;
