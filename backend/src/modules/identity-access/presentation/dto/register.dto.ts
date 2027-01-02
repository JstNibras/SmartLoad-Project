import { z } from "zod";

export const registerSchema = z
  .object({
    fullName: z.string().trim().min(1).max(100),

    email: z.string().trim().toLowerCase().email().max(255),

    phoneNumber: z
      .string()
      .trim()
      .regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit mobile number"),

    password: z
      .string()
      .min(8)
      .max(128)
      .regex(/[A-Z]/, "Password must contain an uppercase letter")
      .regex(/[a-z]/, "Password must contain a lowercase letter")
      .regex(/[0-9]/, "Password must contain a number")
      .regex(/[^A-Za-z0-9]/, "Password must contain a symbol"),

    role: z.enum(["shipper", "transporter"]),

    businessName: z.string().trim().min(1).max(150).optional(),
  })
  .superRefine((data, context) => {
    if (data.role === "shipper" && !data.businessName) {
      context.addIssue({
        code: "custom",
        path: ["businessName"],
        message: "Business name is required for shipper registration",
      });
    }
    if (data.role === "transporter" && data.businessName !== undefined) {
        context.addIssue({
            code: "custom",
            path: ["businessName"],
            message: "Business name is not used for transporter registration",
        });
    }
  });

export type RegisterDto = z.infer<typeof registerSchema>;