import { PrismaTransactionManager } from "../infrastructure/persistence/prisma-transaction-manager.js";
import { Argon2PasswordHasher } from "../modules/identity-access/infrastructure/adapters/argon2-password-hasher.js";
import { PrismaUserRepository } from "../modules/identity-access/infrastructure/repositories/prisma-user.repository.js";
import { AuthController } from "../modules/identity-access/presentation/controllers/auth.controller.js";
import { createAuthRouter } from "../modules/identity-access/presentation/routes/auth.routes.js";
import { PrismaShipperProfileRepository } from "../modules/shipper-management/infrastructure/repositories/prisma-shipper-profile.repository.js";
import { PrismaTransporterProfileRepository } from "../modules/transporter-management/infrastructure/repositories/prisma-transporter-profile.repository.js";
import { RegisterAccountWorkflow } from "../workflows/register-account/register-account.workflow.js";

const registerAccount = new RegisterAccountWorkflow(
  new PrismaTransactionManager(),
  new Argon2PasswordHasher(),
  new PrismaUserRepository(),
  new PrismaShipperProfileRepository(),
  new PrismaTransporterProfileRepository(),
);

export const authRouter = createAuthRouter(
  new AuthController(registerAccount),
);
