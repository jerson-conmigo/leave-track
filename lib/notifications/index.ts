import "server-only";
import { getSql } from "@/lib/db/postgres";
import {
  createPostgresNotificationReadStore,
  memoryNotificationReadStore,
  type MarkReadDeps,
} from "@/lib/notifications/read";

import { memoryNudgeStore } from "@/lib/notifications/nudges-memory";
import { createPostgresNudgeStore } from "@/lib/notifications/nudges-postgres";
import type { NudgeDeps } from "@/lib/notifications/nudges";

export { markNotificationsRead } from "@/lib/notifications/read";
export { runNotificationNudges } from "@/lib/notifications/nudges";

/** Postgres whenever DATABASE_URL is set (always, when deployed); memory otherwise. */
export function getMarkReadDeps(): MarkReadDeps {
  const sql = getSql();
  return { store: sql ? createPostgresNotificationReadStore(sql) : memoryNotificationReadStore };
}

/** TASK-037: the nudge job's store — same switch as every other store. */
export function getNudgeDeps(): NudgeDeps {
  const sql = getSql();
  return { store: sql ? createPostgresNudgeStore(sql) : memoryNudgeStore };
}
