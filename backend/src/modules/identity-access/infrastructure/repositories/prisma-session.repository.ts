import { BaseRepository } from "../../../../infrastructure/persistence/base.repository.js";
import type { TransactionContext } from "../../../../shared/database/transaction.interface.js";
import type {
  SessionRepository,
  StoredSession,
} from "../../application/interfaces/session.repository.js";

export class PrismaSessionRepository
  extends BaseRepository
  implements SessionRepository
{
  constructor() {
    super();
  }

  async create(
    input: { userId: bigint; tokenHash: string; expiresAt: Date },
    transaction?: TransactionContext,
  ): Promise<void> {
    await this.execute(
      (client) =>
        client.userSessions.create({
          data: {
            user_id: input.userId,
            refresh_token_hash: input.tokenHash,
            expires_at: input.expiresAt,
          },
        }),
      transaction,
    );
  }

  async findByTokenHash(tokenHash: string): Promise<StoredSession | null> {
    const row = await this.execute((client) =>
      client.userSessions.findUnique({
        where: { refresh_token_hash: tokenHash },
      }),
    );

    return row
      ? {
          sessionId: row.session_id,
          userId: row.user_id,
          expiresAt: row.expires_at,
          revokedAt: row.revoked_at,
        }
      : null;
  }

  async revoke(
    sessionId: bigint,
    revokedAt: Date,
    transaction?: TransactionContext,
  ): Promise<boolean> {
    const { count } = await this.execute(
      (client) =>
        client.userSessions.updateMany({
          where: { session_id: sessionId, revoked_at: null },
          data: { revoked_at: revokedAt },
        }),
      transaction,
    );

    return count === 1;
  }

  async revokeAllForUser(
    userId: bigint,
    revokedAt: Date,
    transaction?: TransactionContext,
  ): Promise<void> {
    await this.execute(
      (client) =>
        client.userSessions.updateMany({
          where: { user_id: userId, revoked_at: null },
          data: { revoked_at: revokedAt },
        }),
      transaction,
    );
  }
}
