export interface PasswordHasher {
  hash(plainText: string): Promise<string>;

  verify(
    hashedValue: string,
    plainText: string,
  ): Promise<boolean>;
}