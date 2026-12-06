import "server-only";
import { getSql } from "@/lib/db/postgres";
import { memoryCalendarStore } from "@/lib/leave-calendar/memory-store";
import { createPostgresCalendarStore } from "@/lib/leave-calendar/postgres-store";
import type { CalendarDeps } from "@/lib/leave-calendar/service";

export { loadCalendar } from "@/lib/leave-calendar/service";

/** Postgres whenever DATABASE_URL is set (always, when deployed); memory otherwise. */
export function getCalendarDeps(): CalendarDeps {
  const sql = getSql();
  return { store: sql ? createPostgresCalendarStore(sql) : memoryCalendarStore };
}
