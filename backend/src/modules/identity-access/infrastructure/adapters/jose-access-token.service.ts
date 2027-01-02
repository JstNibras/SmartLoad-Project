import { errors, jwtVerify, SignJWT } from "jose";

import { ApplicationError } from "../../../../shared/errors/application-error.js";
import type {
  AccessTokenPayload,
  AccessTokenService,
} from "../../application/interfaces/token.interface.js";
import { ACCESS_TOKEN_LIFETIME_SECONDS } from "../../domain/rules/session.rules.js";

const ALGORITHM = "HS256";
const ISSUER = "smartload-api";
const AUDIENCE = "smartload-web";

export class JoseAccessTokenService implements AccessTokenService {
  private readonly key: Uint8Array;

  constructor(secret: string) {
    this.key = new TextEncoder().encode(secret);
  }

  async sign(payload: AccessTokenPayload): Promise<string> {
    return new SignJWT({ role: payload.role })
      .setProtectedHeader({ alg: ALGORITHM })
      .setSubject(payload.userId.toString())
      .setIssuer(ISSUER)
      .setAudience(AUDIENCE)
      .setIssuedAt()
      .setExpirationTime(`${ACCESS_TOKEN_LIFETIME_SECONDS}s`)
      .sign(this.key);
  }

  async verify(token: string): Promise<AccessTokenPayload> {
    try {
      const { payload } = await jwtVerify(token, this.key, {
        algorithms: [ALGORITHM],
        issuer: ISSUER,
        audience: AUDIENCE,
        requiredClaims: ["sub", "exp"],
      });

      return {
        userId: BigInt(payload.sub as string),
        role: String(payload.role),
      };
    } catch (error) {
      if (error instanceof errors.JWTExpired) {
        throw new ApplicationError(
          "The access token has expired",
          401,
          "TOKEN_EXPIRED",
        );
      }

      throw new ApplicationError("Please log in again", 401, "UNAUTHORIZED");
    }
  }
}
