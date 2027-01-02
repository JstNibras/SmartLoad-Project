export interface OtpCodeService {
  generate(): string;
  hash(userId: bigint, code: string): string;
  matches(userId: bigint, code: string, codeHash: string): boolean;
}
