import { Router } from "express";

import { validateRequest } from "../../../../shared/validation/validate-request.js";
import type { AuthController } from "../controllers/auth.controller.js";
import {
  resendCodeSchema,
  verifyEmailSchema,
} from "../dto/email-verification.dto.js";
import { registerSchema } from "../dto/register.dto.js";

export function createAuthRouter(controller: AuthController): Router {
  const router = Router();

  router.post(
    "/register",
    validateRequest({ body: registerSchema }),
    controller.register,
  );

  router.post(
    "/verify-email",
    validateRequest({ body: verifyEmailSchema }),
    controller.verifyEmail,
  );

  router.post(
    "/resend-code",
    validateRequest({ body: resendCodeSchema }),
    controller.resendCode,
  );

  return router;
}
