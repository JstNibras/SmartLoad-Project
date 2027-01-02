import "dotenv/config";

import { z } from "zod";

/**
 * Environment variable validation schema.
 */
const envSchema = z.object({
    NODE_ENV: z
        .enum(["development", "production", "test"])
        .default("development"),

    PORT: z.coerce
        .number()
        .int()
        .min(1)
        .max(65535)
        .default(4000),

    CORS_ORIGIN: z
        .string()
        .url()
        .default("http://localhost:5173"),

    DATABASE_URL: z
        .string()
        .min(1)
        .refine(
        (value) =>
            value.startsWith("postgresql://") ||
            value.startsWith("postgres://"),
        "DATABASE_URL must be a valid PostgreSQL connection URL",
        ),

    SHADOW_DATABASE_URL: z
        .string()
        .optional(),

    LOG_LEVEL: z
        .enum(["fatal", "error", "warn", "info", "debug", "trace"])
        .default("info"),

    JWT_ACCESS_SECRET: z
        .string()
        .min(32),

    OTP_HASH_SECRET: z
        .string()
        .min(32),

    BREVO_API_KEY: z
        .string()
        .min(1),

    BREVO_SENDER_EMAIL: z.email(),
});

/**
 * Validate environment variables.
 */
const parsedEnv = envSchema.safeParse(process.env);

if (!parsedEnv.success) {
  console.error("Invalid environment configuration:");

  for (const issue of parsedEnv.error.issues) {
    console.error(`- ${issue.path.join(".")}: ${issue.message}`);
  }

  process.exit(1);
}

/**
 * Export validated application configuration.
 */
export const config = {
  nodeEnv: parsedEnv.data.NODE_ENV,
  port: parsedEnv.data.PORT,
  corsOrigin: parsedEnv.data.CORS_ORIGIN,
  databaseUrl: parsedEnv.data.DATABASE_URL,
  shadowDatabaseUrl: parsedEnv.data.SHADOW_DATABASE_URL,
  logLevel: parsedEnv.data.LOG_LEVEL,
  jwtAccessSecret: parsedEnv.data.JWT_ACCESS_SECRET,
  otpHashSecret: parsedEnv.data.OTP_HASH_SECRET,
  brevoApiKey: parsedEnv.data.BREVO_API_KEY,
  brevoSenderEmail: parsedEnv.data.BREVO_SENDER_EMAIL,
} as const;