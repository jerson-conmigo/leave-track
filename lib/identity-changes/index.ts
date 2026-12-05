import "server-only";
import { getAuthProvider } from "@/lib/auth/provider";
import { getSql } from "@/lib/db/postgres";
import { memoryIdentityChangeStore } from "@/lib/identity-changes/memory-store";
import { createPostgresIdentityChangeStore } from "@/lib/identity-changes/postgres-store";
import type { IdentityChangeDeps } from "@/lib/identity-changes/service";
import type { IdentityChangeStore } from "@/lib/identity-changes/store";

export {
  cancelIdentityChange,
  confirmEmailChangeLink,
  decideIdentityChange,
  listIdentityEvents,
  listIdentityEventsTable,
  listIdentityQueue,
  listMyIdentityChanges,
  overrideName,
  reconcileSignInEmail,
  requestIdentityChange,
  sendEmailConfirmation,
} from "@/lib/identity-changes/service";

/** Postgres whenever DATABASE_URL is set (always, when deployed); memory otherwise. */
export function getIdentityChangeStore(): IdentityChangeStore {
  const sql = getSql();
  return sql ? createPostgresIdentityChangeStore(sql) : memoryIdentityChangeStore;
}

export function getIdentityChangeDeps(): IdentityChangeDeps {
  return { store: getIdentityChangeStore(), provider: getAuthProvider() };
}
