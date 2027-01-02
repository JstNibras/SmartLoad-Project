import type { RequestHandler } from "express";

import type { RegisterAccount } from "../../../../shared/contracts/registration.contracts.js";
import type { RegisterDto } from "../dto/register.dto.js";

export class AuthController {
  constructor(private readonly registerAccount: RegisterAccount) {}

  register: RequestHandler = async (req, res) => {
    const user = await this.registerAccount.execute(req.body as RegisterDto);

    res.status(201).json({
      user: {
        userId: Number(user.userId),
        fullName: user.fullName,
        email: user.email,
        phoneNumber: user.phoneNumber,
        role: user.role,
        accountStatus: user.accountStatus,
        emailVerified: user.emailVerifiedAt !== null,
        createdAt: user.createdAt,
      },
      message: "Account created.",
    });
  };
}
