import "server-only";
import { getSql } from "@/lib/db/postgres";
import { memoryAnalyticsStore } from "@/lib/analytics/memory-store";
import { createPostgresAnalyticsStore } from "@/lib/analytics/postgres-store";
import type { AnalyticsDeps } from "@/lib/analytics/service";

export { loadAnalytics, SCOPE_LABEL, SCOPES_FOR_ROLE } from "@/lib/analytics/service";

/** Postgres whenever DATABASE_URL is set (always, when deployed); memory otherwise. */
export function getAnalyticsDeps(): AnalyticsDeps {
  const sql = getSql();
  return { store: sql ? createPostgresAnalyticsStore(sql) : memoryAnalyticsStore };
}
