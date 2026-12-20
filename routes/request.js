
import express from "express";

import {
  createVolunteerRequest,
  getVolunteerRequest,
  getMyRequests,
} from "../controller/request.js";

import { isloggedIn } from "../Validators/isAuthenticated.js";
import wrapAsync from "../utils/wrapAsync.js";

const router = express.Router();

router.use(isloggedIn);

router.post("/", wrapAsync(createVolunteerRequest));

router.get("/me", wrapAsync(getMyRequests));

router.get("/:id", wrapAsync(getVolunteerRequest));

export default router;
