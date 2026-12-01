import "server-only";
import { getSql } from "@/lib/db/postgres";
import { memorySettingsStore } from "@/lib/settings/memory-store";
import { createPostgresSettingsStore } from "@/lib/settings/postgres-store";
import type { SettingsDeps } from "@/lib/settings/service";

import { readSettings } from "@/lib/settings/service";

export { getHrSettings, readSettings, updateSetting } from "@/lib/settings/service";

/** Postgres whenever DATABASE_URL is set (always, when deployed); memory otherwise. */
export function getSettingsDeps(): SettingsDeps {
  const sql = getSql();
  return { store: sql ? createPostgresSettingsStore(sql) : memorySettingsStore };
}

/**
 * TASK-040 (D1): the idle timeout a NEW session gets — HR's setting (else the env default), in
 * seconds. Read once at sign-in and carried by the session token; no per-request read.
 */
export async function signInIdleSeconds(): Promise<number> {
  const minutes = (await readSettings(getSettingsDeps())).session_idle_timeout_minutes;
  return (minutes ?? 30) * 60;
}
