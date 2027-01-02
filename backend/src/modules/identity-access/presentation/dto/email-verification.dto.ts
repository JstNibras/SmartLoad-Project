import { z } from "zod";

const email = z.string().trim().toLowerCase().email().max(255);

export const verifyEmailSchema = z.object({
  email,
  code: z.string().regex(/^[0-9]{6}$/, "Enter the 6-digit code"),
});

export const resendCodeSchema = z.object({ email });

export type VerifyEmailDto = z.infer<typeof verifyEmailSchema>;
export type ResendCodeDto = z.infer<typeof resendCodeSchema>;
