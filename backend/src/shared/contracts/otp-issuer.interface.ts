import type { TransactionContext } from "../database/transaction.interface.js";

export interface IssuedOtp {
  code: string;
  expiresAt: Date;
}

export interface OtpIssuer {
  issueEmailVerification(
    userId: bigint,
    transaction: TransactionContext,
  ): Promise<IssuedOtp>;
}
