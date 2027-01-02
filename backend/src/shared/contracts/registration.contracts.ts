import type { TransactionContext } from "../database/transaction.interface.js";

// Roles allowed through public registration. Admin is never one of them.
export type RegistrationRole = "shipper" | "transporter";

// The saved user. Never add the password hash here.
export interface RegisteredUser {
  userId: bigint;
  fullName: string;
  email: string;
  phoneNumber: string;
  role: string;
  accountStatus: string;
  emailVerifiedAt: Date | null;
  createdAt: Date;
}

// Implemented by identity-access.
export interface AccountCreator {
  create(
    input: {
      fullName: string;
      email: string;
      phoneNumber: string;
      passwordHash: string;
      role: RegistrationRole;
    },
    transaction: TransactionContext,
  ): Promise<RegisteredUser>;
}

// Implemented by shipper-management.
export interface ShipperProfileCreator {
  create(
    input: { shipperId: bigint; businessName: string },
    transaction: TransactionContext,
  ): Promise<void>;
}

// Implemented by transporter-management.
export interface TransporterProfileCreator {
  create(
    input: { transporterId: bigint },
    transaction: TransactionContext,
  ): Promise<void>;
}

// Implemented by the register-account workflow, called by the controller.
export interface RegisterAccountInput {
  fullName: string;
  email: string;
  phoneNumber: string;
  password: string;
  role: RegistrationRole;
  businessName?: string | undefined;
}

export interface RegistrationResult {
  user: RegisteredUser;
  codeExpiresAt: Date;
  codeSent: boolean;
}

export interface RegisterAccount {
  execute(input: RegisterAccountInput): Promise<RegistrationResult>;
}
