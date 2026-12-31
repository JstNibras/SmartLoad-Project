import express from "express";
import cors from "cors";
import helmet from "helmet";

import healthRoutes from "../modules/health/health.routes.js";

import { AppError, errorHandler } from "./error-handler.js";

const app = express();

// 1. Security middleware
app.use(helmet());

// 2. CORS configuration
const allowedOrigin =
  process.env.CORS_ORIGIN ?? "http://localhost:5173";

app.use(
  cors({
    origin: allowedOrigin,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);

// 3. JSON request parsing
app.use(express.json({ limit: "1mb" }));

// 4. API routes
app.use("/api/v1/health", healthRoutes);

// 5. Handle unknown routes
app.use((_req, _res, next) => {
  next(new AppError("Route not found", 404));
});

// 6. Centralized error handler
app.use(errorHandler);

export default app;