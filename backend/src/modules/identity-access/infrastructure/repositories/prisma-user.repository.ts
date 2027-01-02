import { Prisma } from "../../../../../generated/prisma/client.js";

import { BaseRepository } from "../../../../infrastructure/persistence/base.repository.js";
import type {
  AccountCreator,
  RegisteredUser,
} from "../../../../shared/contracts/registration.contracts.js";
import type { TransactionContext } from "../../../../shared/database/transaction.interface.js";
import { ApplicationError } from "../../../../shared/errors/application-error.js";

export class PrismaUserRepository
  extends BaseRepository
  implements AccountCreator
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
}
