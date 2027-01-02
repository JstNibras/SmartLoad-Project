import { BaseRepository } from "../../../../infrastructure/persistence/base.repository.js";
import type { TransactionContext } from "../../../../shared/database/transaction.interface.js";
import type {
  OtpRepository,
  StoredOtp,
} from "../../application/interfaces/otp.repository.js";

const PURPOSE = "email_verification";

export class PrismaOtpRepository
  extends BaseRepository
  implements OtpRepository
{
  constructor() {
    super();
  }

  async create(
    input: { userId: bigint; codeHash: string; expiresAt: Date },
    transaction: TransactionContext,
  ): Promise<void> {
    await this.execute(
      (client) =>
        client.otpCodes.create({
          data: {
            user_id: input.userId,
            purpose: PURPOSE,
            code_hash: input.codeHash,
            expires_at: input.expiresAt,
          },
        }),
      transaction,
    );
  }

  async findLatest(userId: bigint): Promise<StoredOtp | null> {
    const row = await this.execute((client) =>
      client.otpCodes.findFirst({
        where: { user_id: userId, purpose: PURPOSE },
        orderBy: { otp_id: "desc" },
      }),
    );

    return row
      ? {
          otpId: row.otp_id,
          codeHash: row.code_hash,
          expiresAt: row.expires_at,
          usedAt: row.used_at,
        }
      : null;
  }

  async claimAttempt(otpId: bigint, maxAttempts: number): Promise<boolean> {
    const { count } = await this.execute((client) =>
      client.otpCodes.updateMany({
        where: {
          otp_id: otpId,
          used_at: null,
          attempt_count: { lt: maxAttempts },
        },
        data: { attempt_count: { increment: 1 } },
      }),
    );

    return count === 1;
  }

  async markUsed(
    otpId: bigint,
    usedAt: Date,
    transaction: TransactionContext,
  ): Promise<boolean> {
    const { count } = await this.execute(
      (client) =>
        client.otpCodes.updateMany({
          where: { otp_id: otpId, used_at: null },
          data: { used_at: usedAt },
        }),
      transaction,
    );

    return count === 1;
  }

  async getIssueStats(
    userId: bigint,
    since: Date,
    transaction: TransactionContext,
  ): Promise<{ issuedInWindow: number; lastIssuedAt: Date | null }> {
    const result = await this.execute(
      (client) =>
        client.otpCodes.aggregate({
          where: {
            user_id: userId,
            purpose: PURPOSE,
            created_at: { gte: since },
          },
          _count: true,
          _max: { created_at: true },
        }),
      transaction,
    );

    return {
      issuedInWindow: result._count,
      lastIssuedAt: result._max.created_at,
    };
  }
}
