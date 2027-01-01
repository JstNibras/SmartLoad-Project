
import { Router } from "express";

import { validateRequest } from "../../shared/validation/validate-request.js";
import { healthQuerySchema } from "./presentation/health.schema.js";

const router = Router();

router.get(
  "/",
  validateRequest({
    query: healthQuerySchema,
  }),
  (_req, res) => {
    res.status(200).json({
      success: true,
      message: "SmartLoad API is running",
    });
  },
);

export default router;
