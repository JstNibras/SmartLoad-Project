export interface EmailSender {
  sendVerificationCode(input: {
    to: string;
    fullName: string;
    code: string;
  }): Promise<void>;
}
