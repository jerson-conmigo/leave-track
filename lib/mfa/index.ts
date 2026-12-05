import "server-only";
import { getSql } from "@/lib/db/postgres";
import { memoryMfaAuditStore } from "@/lib/mfa/memory-store";
import { createPostgresMfaAuditStore } from "@/lib/mfa/postgres-store";
import type { MfaAuditStore } from "@/lib/mfa/store";

export {
  completeSignInStep,
  confirmAuthenticatorEnrolment,
  listMyAuthenticators,
  needsSecondStep,
  parseCode,
  removeAuthenticator,
  resolvePendingSignIn,
  startAuthenticatorEnrolment,
  startSignInEnrolment,
  turnOffTwoStep,
  verifyAnyFactor,
} from "@/lib/mfa/service";

/** Postgres whenever DATABASE_URL is set (always, when deployed); memory otherwise. */
export function getMfaAuditStore(): MfaAuditStore {
  const sql = getSql();
  return sql ? createPostgresMfaAuditStore(sql) : memoryMfaAuditStore;
}
