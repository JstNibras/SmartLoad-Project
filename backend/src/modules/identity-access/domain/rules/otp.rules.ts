const MINUTE = 60 * 1000;

export const OTP_MAX_ATTEMPTS = 5;
export const OTP_ISSUE_WINDOW_MS = 60 * MINUTE;

const OTP_LIFETIME_MS = 10 * MINUTE;
const OTP_RESEND_COOLDOWN_MS = MINUTE;
const OTP_MAX_ISSUED_PER_WINDOW = 5;

export function getOtpExpiry(now: Date): Date {
  return new Date(now.getTime() + OTP_LIFETIME_MS);
}

export function isOtpExpired(expiresAt: Date, now: Date): boolean {
  return now.getTime() >= expiresAt.getTime();
}

export function canIssueOtp(
  issuedInWindow: number,
  lastIssuedAt: Date | null,
  now: Date,
): boolean {
  if (issuedInWindow >= OTP_MAX_ISSUED_PER_WINDOW) return false;
  if (!lastIssuedAt) return true;

  return now.getTime() - lastIssuedAt.getTime() >= OTP_RESEND_COOLDOWN_MS;
}
