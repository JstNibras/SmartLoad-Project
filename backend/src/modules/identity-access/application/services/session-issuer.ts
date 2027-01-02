import type { RegisteredUser } from "../../../../shared/contracts/registration.contracts.js";
import type { TransactionContext } from "../../../../shared/database/transaction.interface.js";
import {
  ACCESS_TOKEN_LIFETIME_SECONDS,
  getSessionExpiry,
} from "../../domain/rules/session.rules.js";
import type { SessionRepository } from "../interfaces/session.repository.js";
import type {
  AccessTokenService,
  RefreshTokenService,
} from "../interfaces/token.interface.js";

export interface IssuedTokens {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

export class SessionIssuer {
  constructor(
    private readonly sessions: SessionRepository,
    private readonly accessTokens: AccessTokenService,
    private readonly refreshTokens: RefreshTokenService,
  ) {}

  async issue(
    user: RegisteredUser,
    transaction?: TransactionContext,
  ): Promise<IssuedTokens> {
    const refreshToken = this.refreshTokens.generate();
    const accessToken = await this.accessTokens.sign({
      userId: user.userId,
      role: user.role,
    });

    await this.sessions.create(
      {
        userId: user.userId,
        tokenHash: this.refreshTokens.hash(refreshToken),
        expiresAt: getSessionExpiry(new Date()),
      },
      transaction,
    );

    return {
      accessToken,
      refreshToken,
      expiresIn: ACCESS_TOKEN_LIFETIME_SECONDS,
    };
  }
}
