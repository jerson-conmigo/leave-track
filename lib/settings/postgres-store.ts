import { type SqlClient, toIso, toNumber } from "@/lib/db/sql";
import type { SettingsStore } from "@/lib/settings/store";
import { SETTING_KEYS, type SettingKey } from "@/lib/settings/types";

/** SettingsStore over Postgres (TASK-040). The audit row is written by the app_settings trigger. */
export function createPostgresSettingsStore(sql: SqlClient): SettingsStore {
  return {
    async getStored() {
      const rows = await sql.query<{ key: string; value: unknown }>(
        `select key, value from app_settings where key = any($1::text[])`,
        [SETTING_KEYS],
      );
      const out: Partial<Record<SettingKey, number>> = {};
      for (const r of rows) out[r.key as SettingKey] = toNumber(r.value);
      return out;
    },

    async set({ key, value, actorId }) {
      await sql.query(
        `insert into app_settings (key, value, updated_by, updated_at)
         values ($1, to_jsonb($2::numeric), $3, now())
         on conflict (key) do update
           set value = excluded.value, updated_by = excluded.updated_by, updated_at = now()`,
        [key, value, actorId],
      );
    },

    async listChanges(limit) {
      const rows = await sql.query<{
        id: string;
        key: string;
        old_value: unknown;
        new_value: unknown;
        changed_by: string | null;
        changed_by_name: string | null;
        changed_at: unknown;
      }>(
        `select c.id, c.key, c.old_value, c.new_value, c.changed_by, u.name changed_by_name,
                c.changed_at
           from app_setting_changes c
           left join users u on u.id = c.changed_by
          order by c.seq desc
          limit $1`,
        [limit],
      );
      return rows.map((r) => ({
        id: r.id,
        key: r.key,
        oldValue: r.old_value,
        newValue: r.new_value,
        changedBy: r.changed_by,
        changedByName: r.changed_by_name,
        changedAt: toIso(r.changed_at),
      }));
    },
  };
}
