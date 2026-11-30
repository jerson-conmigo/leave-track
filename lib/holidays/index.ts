import "server-only";
import { getSql } from "@/lib/db/postgres";
import { memoryHolidayStore } from "@/lib/holidays/memory-store";
import { createPostgresHolidayStore } from "@/lib/holidays/postgres-store";
import type { HolidayDeps } from "@/lib/holidays/service";

export { addHoliday, removeHoliday } from "@/lib/holidays/service";

/** Postgres whenever DATABASE_URL is set (always, when deployed); memory otherwise. */
export function getHolidayDeps(): HolidayDeps {
  const sql = getSql();
  return { store: sql ? createPostgresHolidayStore(sql) : memoryHolidayStore };
}
