import type { TransactionContext } from "../../../../shared/database/transaction.interface.js";

export interface StoredOtp {
  otpId: bigint;
  codeHash: string;
  expiresAt: Date;
  usedAt: Date | null;
}

export interface OtpRepository {
  create(
    input: { userId: bigint; codeHash: string; expiresAt: Date },
    transaction: TransactionContext,
  ): Promise<void>;
  findLatest(userId: bigint): Promise<StoredOtp | null>;
  claimAttempt(otpId: bigint, maxAttempts: number): Promise<boolean>;
  markUsed(
    otpId: bigint,
    usedAt: Date,
    transaction: TransactionContext,
  ): Promise<boolean>;
  getIssueStats(
    userId: bigint,
    since: Date,
    transaction: TransactionContext,
  ): Promise<{ issuedInWindow: number; lastIssuedAt: Date | null }>;
}
