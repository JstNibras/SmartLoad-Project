import argon2 from "argon2";

import type { PasswordHasher } from "../../application/interfaces/password-hasher.interface.js";

export class Argon2PasswordHasher implements PasswordHasher {
  async hash(plainText: string): Promise<string> {
    return argon2.hash(plainText, {
      type: argon2.argon2id,
    });
  }

  async verify(
    hashedValue: string,
    plainText: string,
  ): Promise<boolean> {
    try {
      return await argon2.verify(hashedValue, plainText);
    } catch {
      return false;
    }
  }
}