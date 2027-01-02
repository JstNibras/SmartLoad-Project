import type { RegisteredUser } from "../../../../shared/contracts/registration.contracts.js";
import type { TransactionContext } from "../../../../shared/database/transaction.interface.js";

export interface UserRepository {
  findByEmail(email: string): Promise<RegisteredUser | null>;
  markEmailVerified(
    userId: bigint,
    verifiedAt: Date,
    transaction: TransactionContext,
  ): Promise<RegisteredUser>;
  lock(userId: bigint, transaction: TransactionContext): Promise<void>;
}
