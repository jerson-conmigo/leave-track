import "server-only";
import { getSql } from "@/lib/db/postgres";
import { getAuthProvider } from "@/lib/auth/provider";
import { deleteFactor, listFactors } from "@/lib/mfa/admin-factors";
import { memoryMfaAuditStore, memoryMfaTargetStore } from "@/lib/mfa/memory-store";
import {
  createPostgresMfaAuditStore,
  createPostgresMfaTargetStore,
} from "@/lib/mfa/postgres-store";
import type { MfaResetDeps } from "@/lib/mfa/service";
import type { MfaAuditStore } from "@/lib/mfa/store";

export {
  completeSignInStep,
  confirmAuthenticatorEnrolment,
  listMyAuthenticators,
  needsSecondStep,
  parseCode,
  removeAuthenticator,
  resetAuthenticator,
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

/** TASK-064 — what an HR Admin's reset needs, including the service-role admin calls. */
export function getMfaResetDeps(): MfaResetDeps {
  const sql = getSql();
  return {
    providerName: getAuthProvider().name,
    targets: sql ? createPostgresMfaTargetStore(sql) : memoryMfaTargetStore,
    audit: getMfaAuditStore(),
    listFactors,
    deleteFactor,
  };
}
