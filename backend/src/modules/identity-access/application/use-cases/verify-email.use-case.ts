import type { RegisteredUser } from "../../../../shared/contracts/registration.contracts.js";
import type { TransactionManager } from "../../../../shared/database/transaction.interface.js";
import { ApplicationError } from "../../../../shared/errors/application-error.js";
import { isOtpExpired, OTP_MAX_ATTEMPTS } from "../../domain/rules/otp.rules.js";
import type { OtpCodeService } from "../interfaces/otp-code.interface.js";
import type { OtpRepository } from "../interfaces/otp.repository.js";
import type { UserRepository } from "../interfaces/user.repository.js";

function invalidCode(): ApplicationError {
  return new ApplicationError(
    "The code is not valid. Check it or request a new one.",
    400,
    "INVALID_CODE",
  );
}

export class VerifyEmailUseCase {
  constructor(
    private readonly transactionManager: TransactionManager,
    private readonly users: UserRepository,
    private readonly otps: OtpRepository,
    private readonly codes: OtpCodeService,
  ) {}

  async execute(input: {
    email: string;
    code: string;
  }): Promise<RegisteredUser> {
    const user = await this.users.findByEmail(input.email);
    if (!user || user.emailVerifiedAt) throw invalidCode();

    const otp = await this.otps.findLatest(user.userId);
    if (!otp || otp.usedAt) throw invalidCode();

    const allowed = await this.otps.claimAttempt(otp.otpId, OTP_MAX_ATTEMPTS);
    if (!allowed) throw invalidCode();

    if (!this.codes.matches(user.userId, input.code, otp.codeHash)) {
      throw invalidCode();
    }

    const now = new Date();
    if (isOtpExpired(otp.expiresAt, now)) {
      throw new ApplicationError(
        "The code has expired. Request a new one.",
        400,
        "CODE_EXPIRED",
      );
    }

    return this.transactionManager.execute(async (transaction) => {
      const used = await this.otps.markUsed(otp.otpId, now, transaction);
      if (!used) throw invalidCode();

      return this.users.markEmailVerified(user.userId, now, transaction);
    });
  }
}
