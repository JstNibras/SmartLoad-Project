export const ACCESS_TOKEN_LIFETIME_SECONDS = 15 * 60;

const REFRESH_TOKEN_LIFETIME_MS = 30 * 24 * 60 * 60 * 1000;
const REUSE_GRACE_MS = 60 * 1000;

export function getSessionExpiry(now: Date): Date {
  return new Date(now.getTime() + REFRESH_TOKEN_LIFETIME_MS);
}

export function isSuspiciousReuse(revokedAt: Date, now: Date): boolean {
  return now.getTime() - revokedAt.getTime() > REUSE_GRACE_MS;
}
