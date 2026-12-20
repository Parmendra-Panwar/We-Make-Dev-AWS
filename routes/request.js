
import express from "express";

import {
  createVolunteerRequest,
  getVolunteerRequest,
  getMyRequests,
} from "../controllers/requestController.js";

import { isloggedIn } from "../middlewares/isLoggedIn.js";
import { wrapAsync } from "../utils/wrapAsync.js";

const router = express.Router();

router.use(isloggedIn);

router.post("/", wrapAsync(createVolunteerRequest));

router.get("/me", wrapAsync(getMyRequests));

router.get("/:id", wrapAsync(getVolunteerRequest));

export default router;
