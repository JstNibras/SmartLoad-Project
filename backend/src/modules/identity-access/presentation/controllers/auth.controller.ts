import type { RequestHandler } from "express";

import type {
  RegisterAccount,
  RegisteredUser,
} from "../../../../shared/contracts/registration.contracts.js";
import type { ResendVerificationCodeUseCase } from "../../application/use-cases/resend-verification-code.use-case.js";
import type { VerifyEmailUseCase } from "../../application/use-cases/verify-email.use-case.js";
import type {
  ResendCodeDto,
  VerifyEmailDto,
} from "../dto/email-verification.dto.js";
import type { RegisterDto } from "../dto/register.dto.js";

function toUserResponse(user: RegisteredUser) {
  return {
    userId: Number(user.userId),
    fullName: user.fullName,
    email: user.email,
    phoneNumber: user.phoneNumber,
    role: user.role,
    accountStatus: user.accountStatus,
    emailVerified: user.emailVerifiedAt !== null,
    createdAt: user.createdAt,
  };
}

export class AuthController {
  constructor(
    private readonly registerAccount: RegisterAccount,
    private readonly verifyEmailUseCase: VerifyEmailUseCase,
    private readonly resendCodeUseCase: ResendVerificationCodeUseCase,
  ) {}

  register: RequestHandler = async (req, res) => {
    const { user, codeExpiresAt, codeSent } =
      await this.registerAccount.execute(req.body as RegisterDto);

    res.status(201).json({
      user: toUserResponse(user),
      codeExpiresAt,
      message: codeSent
        ? "We sent a 6-digit code to your email."
        : "Account created, but the code could not be sent. Please request a new code.",
    });
  };

  verifyEmail: RequestHandler = async (req, res) => {
    const user = await this.verifyEmailUseCase.execute(
      req.body as VerifyEmailDto,
    );

    res.status(200).json({
      user: toUserResponse(user),
      message: "Email confirmed.",
    });
  };

  resendCode: RequestHandler = async (req, res) => {
    const { email } = req.body as ResendCodeDto;
    await this.resendCodeUseCase.execute(email);

    res.status(202).json({
      success: true,
      message: "If the account is waiting for a code, a new one is sent.",
    });
  };
}
