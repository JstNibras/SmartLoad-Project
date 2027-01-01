import { z } from "zod";

export const healthQuerySchema = z.object({
  check: z.enum(["basic", "detailed"]).default("basic"),
});