import type { RegisteredUser } from "../../../../shared/contracts/registration.contracts.js";
import type { TransactionContext } from "../../../../shared/database/transaction.interface.js";

export interface UserCredentials {
  user: RegisteredUser;
  passwordHash: string | null;
}

export interface UserRepository {
  findByEmail(email: string): Promise<RegisteredUser | null>;
  findById(userId: bigint): Promise<RegisteredUser | null>;
  findCredentialsByEmail(email: string): Promise<UserCredentials | null>;
  markEmailVerified(
    userId: bigint,
    verifiedAt: Date,
    transaction: TransactionContext,
  ): Promise<RegisteredUser>;
  lock(userId: bigint, transaction: TransactionContext): Promise<void>;
}
