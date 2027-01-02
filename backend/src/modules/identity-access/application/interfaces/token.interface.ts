export interface AccessTokenPayload {
  userId: bigint;
  role: string;
}

export interface AccessTokenService {
  sign(payload: AccessTokenPayload): Promise<string>;
  verify(token: string): Promise<AccessTokenPayload>;
}

export interface RefreshTokenService {
  generate(): string;
  hash(token: string): string;
}
