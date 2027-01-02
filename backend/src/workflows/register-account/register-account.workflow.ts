import type { EmailSender } from "../../shared/contracts/email-sender.interface.js";
import type { OtpIssuer } from "../../shared/contracts/otp-issuer.interface.js";
import type { PasswordHasher } from "../../shared/contracts/password-hasher.interface.js";
import type {
  AccountCreator,
  RegisterAccount,
  RegisterAccountInput,
  RegistrationResult,
  ShipperProfileCreator,
  TransporterProfileCreator,
} from "../../shared/contracts/registration.contracts.js";
import type { TransactionManager } from "../../shared/database/transaction.interface.js";
import { ApplicationError } from "../../shared/errors/application-error.js";
import { logger } from "../../shared/logging/logger.js";

export class RegisterAccountWorkflow implements RegisterAccount {
  constructor(
    private readonly transactionManager: TransactionManager,
    private readonly passwordHasher: PasswordHasher,
    private readonly accounts: AccountCreator,
    private readonly shipperProfiles: ShipperProfileCreator,
    private readonly transporterProfiles: TransporterProfileCreator,
    private readonly otpIssuer: OtpIssuer,
    private readonly emailSender: EmailSender,
  ) {}

  async execute(input: RegisterAccountInput): Promise<RegistrationResult> {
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
    const { user, otp } = await this.transactionManager.execute(async (transaction) => {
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

      const otp = await this.otpIssuer.issueEmailVerification(
        user.userId,
        transaction,
      );

      return { user, otp };
    });

    let codeSent = true;

    try {
      await this.emailSender.sendVerificationCode({
        to: user.email,
        fullName: user.fullName,
        code: otp.code,
      });
    } catch (error) {
      codeSent = false;
      logger.error(
        { err: error, userId: user.userId.toString() },
        "Verification email could not be sent",
      );
    }

    return { user, codeExpiresAt: otp.expiresAt, codeSent };
  }
}
