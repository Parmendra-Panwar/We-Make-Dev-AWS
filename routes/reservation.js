
import express from "express";

import {
  getIncomingReservations,
  getRequestReservations,
  fulfillReservation,
  releaseReservation,
} from "../controller/reservation.js";

import { isloggedIn } from "../Validators/isAuthenticated.js";
import wrapAsync from "../utils/wrapAsync.js";

const router = express.Router();

router.use(isloggedIn);

router.get("/incoming", wrapAsync(getIncomingReservations));

router.get("/request/:requestId", wrapAsync(getRequestReservations));

router.patch("/:id/fulfill", wrapAsync(fulfillReservation));

router.patch("/:id/release", wrapAsync(releaseReservation));

export default router;
