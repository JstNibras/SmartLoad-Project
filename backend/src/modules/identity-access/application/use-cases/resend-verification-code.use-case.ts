import type { EmailSender } from "../../../../shared/contracts/email-sender.interface.js";
import type { OtpIssuer } from "../../../../shared/contracts/otp-issuer.interface.js";
import type { TransactionManager } from "../../../../shared/database/transaction.interface.js";
import { logger } from "../../../../shared/logging/logger.js";
import { canIssueOtp, OTP_ISSUE_WINDOW_MS } from "../../domain/rules/otp.rules.js";
import type { OtpRepository } from "../interfaces/otp.repository.js";
import type { UserRepository } from "../interfaces/user.repository.js";

export class ResendVerificationCodeUseCase {
  constructor(
    private readonly transactionManager: TransactionManager,
    private readonly users: UserRepository,
    private readonly otps: OtpRepository,
    private readonly otpIssuer: OtpIssuer,
    private readonly emailSender: EmailSender,
  ) {}

  async execute(email: string): Promise<void> {
    const user = await this.users.findByEmail(email);
    if (!user || user.emailVerifiedAt) return;

    const otp = await this.transactionManager.execute(async (transaction) => {
      await this.users.lock(user.userId, transaction);

      const now = new Date();
      const stats = await this.otps.getIssueStats(
        user.userId,
        new Date(now.getTime() - OTP_ISSUE_WINDOW_MS),
        transaction,
      );

      if (!canIssueOtp(stats.issuedInWindow, stats.lastIssuedAt, now)) {
        return null;
      }

      return this.otpIssuer.issueEmailVerification(user.userId, transaction);
    });

    if (!otp) return;

    void this.emailSender
      .sendVerificationCode({
        to: user.email,
        fullName: user.fullName,
        code: otp.code,
      })
      .catch((error: unknown) => {
        logger.error(
          { err: error, userId: user.userId.toString() },
          "Verification email could not be sent",
        );
      });
  }
}
