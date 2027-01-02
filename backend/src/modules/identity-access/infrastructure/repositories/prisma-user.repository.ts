import { Prisma, type Users } from "../../../../../generated/prisma/client.js";

import { BaseRepository } from "../../../../infrastructure/persistence/base.repository.js";
import type {
  AccountCreator,
  RegisteredUser,
} from "../../../../shared/contracts/registration.contracts.js";
import type { TransactionContext } from "../../../../shared/database/transaction.interface.js";
import { ApplicationError } from "../../../../shared/errors/application-error.js";
import type {
  UserCredentials,
  UserRepository,
} from "../../application/interfaces/user.repository.js";

function toRegisteredUser(row: Omit<Users, "password_hash">): RegisteredUser {
  return {
    userId: row.user_id,
    fullName: row.full_name,
    email: row.email,
    phoneNumber: row.phone_number,
    role: row.role,
    accountStatus: row.account_status,
    emailVerifiedAt: row.email_verified_at,
    createdAt: row.created_at,
  };
}

export class PrismaUserRepository
  extends BaseRepository
  implements AccountCreator, UserRepository
{
  constructor() {
    super();
  }

  async create(
    input: Parameters<AccountCreator["create"]>[0],
    transaction: TransactionContext,
  ): Promise<RegisteredUser> {
    try {
      const row = await this.execute(
        (client) =>
          client.users.create({
            data: {
              full_name: input.fullName,
              email: input.email,
              phone_number: input.phoneNumber,
              password_hash: input.passwordHash,
              role: input.role,
            },

            omit: { password_hash: true },
          }),
        transaction,
      );

      return toRegisteredUser(row);
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2002"
      ) {
        throw new ApplicationError(
          "Email or phone number already registered",
          409,
          "CONFLICT",
        );
      }

      throw error;
    }
  }

  async findByEmail(email: string): Promise<RegisteredUser | null> {
    const row = await this.execute((client) =>
      client.users.findUnique({
        where: { email },
        omit: { password_hash: true },
      }),
    );

    return row ? toRegisteredUser(row) : null;
  }

  async findById(userId: bigint): Promise<RegisteredUser | null> {
    const row = await this.execute((client) =>
      client.users.findUnique({
        where: { user_id: userId },
        omit: { password_hash: true },
      }),
    );

    return row ? toRegisteredUser(row) : null;
  }

  async findCredentialsByEmail(
    email: string,
  ): Promise<UserCredentials | null> {
    const row = await this.execute((client) =>
      client.users.findUnique({ where: { email } }),
    );

    return row
      ? { user: toRegisteredUser(row), passwordHash: row.password_hash }
      : null;
  }

  async markEmailVerified(
    userId: bigint,
    verifiedAt: Date,
    transaction: TransactionContext,
  ): Promise<RegisteredUser> {
    const row = await this.execute(
      (client) =>
        client.users.update({
          where: { user_id: userId },
          data: { email_verified_at: verifiedAt, updated_at: verifiedAt },
          omit: { password_hash: true },
        }),
      transaction,
    );

    return toRegisteredUser(row);
  }

  async lock(
    userId: bigint,
    transaction: TransactionContext,
  ): Promise<void> {
    await this.execute(
      (client) =>
        client.$queryRaw`SELECT user_id FROM users WHERE user_id = ${userId} FOR UPDATE`,
      transaction,
    );
  }
}
