import express from "express";
const router = express.Router();

import * as authController from "../controller/userAuth.js";

import { isloggedIn } from "../Validators/isAuthenticated.js";
import wrapAsync from "../utils/wrapAsync.js";

router.post("/signup", wrapAsync(authController.signup));

router.post("/login", wrapAsync(authController.login));

router.put("/profile", isloggedIn, wrapAsync(authController.updateProfile));

router.put("/password", isloggedIn, wrapAsync(authController.updatePassword));

export default router;
