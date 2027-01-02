import type {
  IssuedOtp,
  OtpIssuer,
} from "../../../../shared/contracts/otp-issuer.interface.js";
import type { TransactionContext } from "../../../../shared/database/transaction.interface.js";
import { getOtpExpiry } from "../../domain/rules/otp.rules.js";
import type { OtpCodeService } from "../interfaces/otp-code.interface.js";
import type { OtpRepository } from "../interfaces/otp.repository.js";

export class EmailVerificationOtpIssuer implements OtpIssuer {
  constructor(
    private readonly otps: OtpRepository,
    private readonly codes: OtpCodeService,
  ) {}

  async issueEmailVerification(
    userId: bigint,
    transaction: TransactionContext,
  ): Promise<IssuedOtp> {
    const code = this.codes.generate();
    const expiresAt = getOtpExpiry(new Date());

    await this.otps.create(
      { userId, codeHash: this.codes.hash(userId, code), expiresAt },
      transaction,
    );

    return { code, expiresAt };
  }
}
