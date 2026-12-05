import { numbered } from "@/lib/data/numbered";
import type { SortOf } from "@/lib/pagination/offset";
import { type SqlClient, toIso, toNumber } from "@/lib/db/sql";
import type { SettingsStore } from "@/lib/settings/store";
import { SETTING_DEFINITIONS, SETTING_KEYS, type SettingKey } from "@/lib/settings/types";

type ChangeRow = {
  id: string;
  key: string;
  old_value: unknown;
  new_value: unknown;
  changed_by: string | null;
  changed_by_name: string | null;
  changed_at: unknown;
};
const CHANGE_COLUMNS = `c.id, c.key, c.old_value, c.new_value, c.changed_by,
  u.name changed_by_name, c.changed_at`;
const CHANGE_FROM = `app_setting_changes c left join users u on u.id = c.changed_by`;
/** Sort by the label people see, not the stored key. Built from our own constants only. */
const BY_LABEL = `case c.key ${SETTING_KEYS.map(
  (k) => `when '${k}' then '${SETTING_DEFINITIONS[k].label.toLowerCase().replaceAll("'", "''")}'`,
).join(" ")} else c.key end`;
const changeOf = (r: ChangeRow) => ({
  id: r.id,
  key: r.key,
  oldValue: r.old_value,
  newValue: r.new_value,
  changedBy: r.changed_by,
  changedByName: r.changed_by_name,
  changedAt: toIso(r.changed_at),
});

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
      const rows = await sql.query<ChangeRow>(
        `select ${CHANGE_COLUMNS} from ${CHANGE_FROM} order by c.seq desc limit $1`,
        [limit],
      );
      return rows.map(changeOf);
    },

    async listChangesTable(request) {
      const page = await numbered<ChangeRow, SortOf<"settingChanges">>(sql, request, {
        select: CHANGE_COLUMNS,
        from: CHANGE_FROM,
        where: "true",
        params: [],
        ts: "c.changed_at",
        id: "c.id",
        // `seq` is the order the changes were written in.
        sorts: { when: "c.seq", setting: BY_LABEL, by: "lower(u.name)" },
        tie: { setting: "c.seq desc", by: "c.seq desc" },
      });
      return { ...page, items: page.items.map(changeOf) };
    },
  };
}
