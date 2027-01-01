import app from "./app/app.js";

import { config } from "./shared/config/env.js";
import { logger } from "./shared/logging/logger.js";
import { prisma } from "./infrastructure/persistence/prisma-client.js";

async function startServer(): Promise<void> {
  try {
    // 1. Connect to PostgreSQL
    await prisma.$connect();

    logger.info(
      "PostgreSQL database connected successfully",
    );

    // 2. Start HTTP server
    const server = app.listen(config.port, () => {
      logger.info(
        {
          port: config.port,
          environment: config.nodeEnv,
        },
        "SmartLoad API started successfully",
      );
    });

    // 3. Handle server errors
    server.on("error", (error) => {
      logger.fatal(
        { err: error },
        "SmartLoad server startup failed",
      );

      void prisma.$disconnect().finally(() => {
        process.exit(1);
      });
    });

    // 4. Graceful shutdown
    const shutdown = (signal: string): void => {
      logger.info(
        { signal },
        "Server shutdown initiated",
      );

      server.close((error) => {
        if (error) {
          logger.error(
            { err: error },
            "HTTP server shutdown failed",
          );
        }

        void prisma
          .$disconnect()
          .then(() => {
            logger.info(
              "PostgreSQL connection closed",
            );

            process.exit(error ? 1 : 0);
          })
          .catch((disconnectError: unknown) => {
            logger.error(
              { err: disconnectError },
              "Database disconnection failed",
            );

            process.exit(1);
          });
      });
    };

    process.once("SIGINT", () => shutdown("SIGINT"));
    process.once("SIGTERM", () => shutdown("SIGTERM"));
  } catch (error) {
    logger.fatal(
      { err: error },
      "Failed to start SmartLoad because database connection failed",
    );

    await prisma.$disconnect().catch(() => undefined);

    process.exit(1);
  }
}

void startServer();