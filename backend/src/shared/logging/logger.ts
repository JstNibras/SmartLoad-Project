import pino from "pino";

import { config } from "../config/env.js";

export const logger = pino({
  level: config.logLevel,

  redact: {
    paths: [
      "password",
      "*.password",
      "token",
      "*.token",
      "authorization",
      "req.headers.authorization",
      "cookie",
      "DATABASE_URL",
      "SHADOW_DATABASE_URL",
    ],
    censor: "[REDACTED]",
  },

  ...(config.nodeEnv === "development"
    ? {
        transport: {
          target: "pino-pretty",
          options: {
            colorize: true,
            translateTime: "SYS:standard",
            ignore: "pid,hostname",
          },
        },
      }
    : {}),
});