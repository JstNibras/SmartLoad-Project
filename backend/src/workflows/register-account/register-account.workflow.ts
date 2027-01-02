import type { PasswordHasher } from "../../shared/contracts/password-hasher.interface.js";
import type {
  AccountCreator,
  RegisterAccount,
  RegisterAccountInput,
  RegisteredUser,
  ShipperProfileCreator,
  TransporterProfileCreator,
} from "../../shared/contracts/registration.contracts.js";
import type { TransactionManager } from "../../shared/database/transaction.interface.js";
import { ApplicationError } from "../../shared/errors/application-error.js";

export class RegisterAccountWorkflow implements RegisterAccount {
  constructor(
    private readonly transactionManager: TransactionManager,
    private readonly passwordHasher: PasswordHasher,
    private readonly accounts: AccountCreator,
    private readonly shipperProfiles: ShipperProfileCreator,
    private readonly transporterProfiles: TransporterProfileCreator,
  ) {}

  async execute(input: RegisterAccountInput): Promise<RegisteredUser> {
    // Keep the plain password out of everything passed to the repositories.
    const { password, businessName, ...account } = input;

    if (account.role === "shipper" && !businessName) {
      throw new ApplicationError(
        "Business name is required",
        400,
        "VALIDATION_ERROR",
      );
    }

    // Hashing is slow on purpose, so do it before a transaction is opened.
    const passwordHash = await this.passwordHasher.hash(password);

    // The user and the profile are saved together or not at all.
    return this.transactionManager.execute(async (transaction) => {
      const user = await this.accounts.create(
        { ...account, passwordHash },
        transaction,
      );

      if (account.role === "shipper" && businessName) {
        await this.shipperProfiles.create(
          { shipperId: user.userId, businessName },
          transaction,
        );
      } else {
        await this.transporterProfiles.create(
          { transporterId: user.userId },
          transaction,
        );
      }

      return user;
    });
  }
}
