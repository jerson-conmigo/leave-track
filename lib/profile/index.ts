import "server-only";
import { getSql } from "@/lib/db/postgres";
import { memoryProfileStore } from "@/lib/profile/memory-store";
import { createPostgresProfileStore } from "@/lib/profile/postgres-store";
import type { ProfileStore } from "@/lib/profile/store";

export { changePassword } from "@/lib/profile/service";

/** Postgres whenever DATABASE_URL is set (always, when deployed); memory otherwise. */
export function getProfileStore(): ProfileStore {
  const sql = getSql();
  return sql ? createPostgresProfileStore(sql) : memoryProfileStore;
}
