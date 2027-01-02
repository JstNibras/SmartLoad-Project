import type { EmailSender } from "../../shared/contracts/email-sender.interface.js";

const BREVO_URL = "https://api.brevo.com/v3/smtp/email";
const TIMEOUT_MS = 10_000;

export class BrevoEmailSender implements EmailSender {
  constructor(
    private readonly apiKey: string,
    private readonly senderEmail: string,
  ) {}

  async sendVerificationCode(input: {
    to: string;
    fullName: string;
    code: string;
  }): Promise<void> {
    const response = await fetch(BREVO_URL, {
      method: "POST",
      headers: {
        "api-key": this.apiKey,
        "content-type": "application/json",
        accept: "application/json",
      },
      body: JSON.stringify({
        sender: { name: "SmartLoad", email: this.senderEmail },
        to: [{ email: input.to, name: input.fullName }],
        subject: "Your SmartLoad verification code",
        textContent: [
          `Hello ${input.fullName},`,
          "",
          `Your SmartLoad verification code is ${input.code}.`,
          "It is valid for 10 minutes. Do not share it with anyone.",
          "",
          "If you did not create a SmartLoad account, ignore this email.",
        ].join("\n"),
      }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });

    if (!response.ok) {
      throw new Error(`Brevo rejected the email (HTTP ${response.status})`);
    }
  }
}
