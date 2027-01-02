import type { PasswordHasher } from "../../../../shared/contracts/password-hasher.interface.js";
import type { RegisteredUser } from "../../../../shared/contracts/registration.contracts.js";
import { ApplicationError } from "../../../../shared/errors/application-error.js";
import { assertAccountActive } from "../../domain/policies/account-access.policy.js";
import type { UserRepository } from "../interfaces/user.repository.js";
import type { IssuedTokens, SessionIssuer } from "../services/session-issuer.js";

export class LoginUseCase {
  private dummyHash: Promise<string> | undefined;

  constructor(
    private readonly users: UserRepository,
    private readonly passwordHasher: PasswordHasher,
    private readonly sessionIssuer: SessionIssuer,
  ) {}

  async execute(input: {
    email: string;
    password: string;
  }): Promise<{ user: RegisteredUser; tokens: IssuedTokens }> {
    const found = await this.users.findCredentialsByEmail(input.email);

    this.dummyHash ??= this.passwordHasher.hash("not-a-real-password");
    const passwordHash = found?.passwordHash ?? (await this.dummyHash);
    const matches = await this.passwordHasher.verify(
      passwordHash,
      input.password,
    );

    if (!found?.passwordHash || !matches) {
      throw new ApplicationError(
        "Email or password is incorrect",
        401,
        "UNAUTHORIZED",
      );
    }

    assertAccountActive(found.user.accountStatus);

    if (!found.user.emailVerifiedAt) {
      throw new ApplicationError(
        "Confirm your email before logging in",
        403,
        "EMAIL_NOT_VERIFIED",
      );
    }

    const tokens = await this.sessionIssuer.issue(found.user);

    return { user: found.user, tokens };
  }
}
