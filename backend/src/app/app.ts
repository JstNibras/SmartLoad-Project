import express from "express";
import cors from "cors";
import helmet from "helmet";

import healthRoutes from "../modules/health/health.routes.js";

import { config } from "../shared/config/env.js";
import { ApplicationError } from "../shared/errors/application-error.js";
import { authRouter } from "./container.js";
import { errorHandler } from "./error-handler.js";

const app = express();

// 1. Security middleware
app.use(helmet());

// 2. CORS configuration
app.use(
  cors({
    origin: config.corsOrigin,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);

// 3. JSON request parsing
app.use(express.json({ limit: "1mb" }));

// 4. API routes
app.use("/api/v1/health", healthRoutes);
app.use("/api/v1/auth", authRouter);

// 5. Handle unknown routes
app.use((_req, _res, next) => {
  next(
    new ApplicationError(
      "Route not found",
      404,
      "ROUTE_NOT_FOUND",
    ),
  );
});

// 6. Centralized error handler
app.use(errorHandler);

export default app;