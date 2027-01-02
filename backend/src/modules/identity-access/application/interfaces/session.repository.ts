import type { TransactionContext } from "../../../../shared/database/transaction.interface.js";

export interface StoredSession {
  sessionId: bigint;
  userId: bigint;
  expiresAt: Date;
  revokedAt: Date | null;
}

export interface SessionRepository {
  create(
    input: { userId: bigint; tokenHash: string; expiresAt: Date },
    transaction?: TransactionContext,
  ): Promise<void>;
  findByTokenHash(tokenHash: string): Promise<StoredSession | null>;
  revoke(
    sessionId: bigint,
    revokedAt: Date,
    transaction?: TransactionContext,
  ): Promise<boolean>;
  revokeAllForUser(
    userId: bigint,
    revokedAt: Date,
    transaction?: TransactionContext,
  ): Promise<void>;
}
