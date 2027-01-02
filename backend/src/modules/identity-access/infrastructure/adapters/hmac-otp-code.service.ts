import { createHmac, randomInt, timingSafeEqual } from "node:crypto";

import type { OtpCodeService } from "../../application/interfaces/otp-code.interface.js";

export class HmacOtpCodeService implements OtpCodeService {
  constructor(private readonly secret: string) {}

  generate(): string {
    return randomInt(0, 1_000_000).toString().padStart(6, "0");
  }

  hash(userId: bigint, code: string): string {
    return createHmac("sha256", this.secret)
      .update(`email_verification:${userId}:${code}`)
      .digest("hex");
  }

  matches(userId: bigint, code: string, codeHash: string): boolean {
    const actual = Buffer.from(this.hash(userId, code), "hex");
    const expected = Buffer.from(codeHash, "hex");

    return (
      actual.length === expected.length && timingSafeEqual(actual, expected)
    );
  }
}
