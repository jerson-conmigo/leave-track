import "server-only";
import { getSql } from "@/lib/db/postgres";
import { memoryWorkRequestStore } from "@/lib/work-requests/memory-store";
import { createPostgresWorkRequestStore } from "@/lib/work-requests/postgres-store";
import type { WorkRequestDeps } from "@/lib/work-requests/service";
export {
  listOpenConflicts,
  recordConflictException,
} from "@/lib/work-requests/conflict-exceptions";

export {
  cancelWorkRequest,
  decideWorkRequest,
  processPayrollRecord,
  submitWorkRequest,
} from "@/lib/work-requests/service";

/** Postgres whenever DATABASE_URL is set (always, when deployed); memory otherwise. */
export function getWorkRequestDeps(): WorkRequestDeps {
  const sql = getSql();
  return { store: sql ? createPostgresWorkRequestStore(sql) : memoryWorkRequestStore };
}
