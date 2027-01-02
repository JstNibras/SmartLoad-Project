import type { ErrorRequestHandler } from "express";

import { ApplicationError } from "../shared/errors/application-error.js";
import { logger } from "../shared/logging/logger.js";

export const errorHandler: ErrorRequestHandler = (
  error: unknown,
  _req,
  res,
  _next,
): void => {
  // express.json() attaches the raw body to its parse error.
  // Never log that error object: the body may contain a password.
  if (error instanceof SyntaxError && "body" in error) {
    logger.warn(
      {
        code: "VALIDATION_ERROR",
        statusCode: 400,
      },
      "Malformed JSON body",
    );

    res.status(400).json({
      success: false,
      error: {
        code: "VALIDATION_ERROR",
        message: "Malformed JSON body",
      },
    });

    return;
  }

  if (error instanceof ApplicationError) {
    logger.warn(
      {
        code: error.code,
        statusCode: error.statusCode,
      },
      error.message,
    );

    res.status(error.statusCode).json({
      success: false,
      error: {
        code: error.code,
        message: error.message,
      },
    });

    return;
  }

  logger.error(
    {
      err: error,
    },
    "Unexpected application error",
  );

  res.status(500).json({
    success: false,
    error: {
      code: "INTERNAL_SERVER_ERROR",
      message: "Internal server error",
    },
  });
};