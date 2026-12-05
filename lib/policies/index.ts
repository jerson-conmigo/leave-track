import "server-only";
import { getSql } from "@/lib/db/postgres";
import { memoryPolicyStore } from "@/lib/policies/memory-store";
import { createPostgresPolicyStore } from "@/lib/policies/postgres-store";
import type { PolicyDeps } from "@/lib/policies/schedule";

export { schedulePolicy, withdrawPolicy } from "@/lib/policies/schedule";

/** Postgres whenever DATABASE_URL is set (always, when deployed); memory otherwise. */
export function getPolicyDeps(): PolicyDeps {
  const sql = getSql();
  return { store: sql ? createPostgresPolicyStore(sql) : memoryPolicyStore };
}
