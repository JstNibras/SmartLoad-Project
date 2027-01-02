import { BrevoEmailSender } from "../infrastructure/email/brevo-email-sender.js";
import { PrismaTransactionManager } from "../infrastructure/persistence/prisma-transaction-manager.js";
import { EmailVerificationOtpIssuer } from "../modules/identity-access/application/services/email-verification-otp-issuer.js";
import { ResendVerificationCodeUseCase } from "../modules/identity-access/application/use-cases/resend-verification-code.use-case.js";
import { VerifyEmailUseCase } from "../modules/identity-access/application/use-cases/verify-email.use-case.js";
import { Argon2PasswordHasher } from "../modules/identity-access/infrastructure/adapters/argon2-password-hasher.js";
import { HmacOtpCodeService } from "../modules/identity-access/infrastructure/adapters/hmac-otp-code.service.js";
import { PrismaOtpRepository } from "../modules/identity-access/infrastructure/repositories/prisma-otp.repository.js";
import { PrismaUserRepository } from "../modules/identity-access/infrastructure/repositories/prisma-user.repository.js";
import { AuthController } from "../modules/identity-access/presentation/controllers/auth.controller.js";
import { createAuthRouter } from "../modules/identity-access/presentation/routes/auth.routes.js";
import { PrismaShipperProfileRepository } from "../modules/shipper-management/infrastructure/repositories/prisma-shipper-profile.repository.js";
import { PrismaTransporterProfileRepository } from "../modules/transporter-management/infrastructure/repositories/prisma-transporter-profile.repository.js";
import { config } from "../shared/config/env.js";
import { RegisterAccountWorkflow } from "../workflows/register-account/register-account.workflow.js";

const transactionManager = new PrismaTransactionManager();
const users = new PrismaUserRepository();
const otps = new PrismaOtpRepository();
const otpCodes = new HmacOtpCodeService(config.otpHashSecret);

const emailSender = new BrevoEmailSender(
  config.brevoApiKey,
  config.brevoSenderEmail,
);

const otpIssuer = new EmailVerificationOtpIssuer(otps, otpCodes);

const registerAccount = new RegisterAccountWorkflow(
  transactionManager,
  new Argon2PasswordHasher(),
  users,
  new PrismaShipperProfileRepository(),
  new PrismaTransporterProfileRepository(),
  otpIssuer,
  emailSender,
);

const verifyEmail = new VerifyEmailUseCase(
  transactionManager,
  users,
  otps,
  otpCodes,
);

const resendCode = new ResendVerificationCodeUseCase(
  transactionManager,
  users,
  otps,
  otpIssuer,
  emailSender,
);

export const authRouter = createAuthRouter(
  new AuthController(registerAccount, verifyEmail, resendCode),
);
