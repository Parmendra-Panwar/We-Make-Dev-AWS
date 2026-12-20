import "dotenv/config";

import express from "express";
const app = express();
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit"; // Rate limiter import
import { ExpressError } from "./utils/ExpressError.js";
import connectDB from "./config/db.js";

// 1. Database Connection
connectDB();

// 2. Security Middlewares
app.use(helmet()); 

// Rate Limiting Configuration
const limiter = rateLimit({
  windowMs: 10 * 60 * 1000, // 10 minutes
  max: 1000, // max 1000 requests per 10 mins
  standardHeaders: true, 
  legacyHeaders: false, 
  message: {
    success: false,
    error: "Too many requests, please try again after 15 minutes.",
  },
});
app.use("/api/", limiter);

// CORS Configuration
const allowedOrigins = [
  "http://localhost:5173",
  process.env.FRONTEND_URL
];

app.use(cors({
  origin: function (origin, callback) {
    if (!origin) return callback(null, true);
    if (allowedOrigins.indexOf(origin) === -1) {
      return callback(new Error('CORS policy error'), false);
    }
    return callback(null, true);
  },
  credentials: true
}));

app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// 3. Routes
import inventoryRouter from "./routes/inventory.js";
import userAuthRouter from "./routes/userAuth.js";
import temporaryInventoryRouter from "./routes/temporaryInventory.js";
import inventoryTransaction from "./routes/inventoryTransaction.js";
import request from "./routes/request.js";
import reservation from "./routes/reservation.js";

import { startTemporaryInventoryCleanup } from "./controller/temporaryInventory.js";

app.get("/", (req, res) => {
  res.json({ message: "WarmGridLink API is live and secure!" });
});

app.use("/api/v1/auth", userAuthRouter);
app.use("/api/v1/inventory", inventoryRouter);
app.use("/api/v1/temporary-inventory", temporaryInventoryRouter);
app.use("/api/v1/inventory-transaction", inventoryTransaction);
app.use("/api/v1/requests", request);
app.use("/api/v1/reservations", reservation);

startTemporaryInventoryCleanup();

// 4. Error Handlers
app.use((req, res, next) => {
  next(new ExpressError(404, "Route not found"));
});

app.use((err, req, res, next) => {
  let { statusCode = 500, message = "Something went wrong" } = err;
  res.status(statusCode).json({
    success: false,
    error: process.env.NODE_ENV === "production" ? message : err.stack,
    statusCode
  });
});

// 5. Port
const PORT = process.env.PORT || 8080;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});