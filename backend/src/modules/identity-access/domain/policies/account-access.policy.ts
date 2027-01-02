import { ApplicationError } from "../../../../shared/errors/application-error.js";

export function assertAccountActive(accountStatus: string): void {
  if (accountStatus === "active") return;

  if (accountStatus === "suspended") {
    throw new ApplicationError(
      "This account is suspended",
      403,
      "ACCOUNT_SUSPENDED",
    );
  }

  throw new ApplicationError(
    "This account is not active",
    403,
    "ACCOUNT_INACTIVE",
  );
}
