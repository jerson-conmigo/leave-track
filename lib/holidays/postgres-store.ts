import type { Holiday, HolidayKind } from "@/lib/data/types";
import { type SqlClient, toIso } from "@/lib/db/sql";
import type { HolidayStore } from "@/lib/holidays/store";

type Row = {
  id: string;
  holiday_date: string;
  name: string;
  kind: HolidayKind;
  created_by: string | null;
  created_at: unknown;
  removed_at: unknown;
  removed_by: string | null;
};
const RETURNING = `returning id, holiday_date::text, name, kind, created_by, created_at,
                             removed_at, removed_by`;
const toHoliday = (r: Row): Holiday => ({
  id: r.id,
  date: r.holiday_date,
  name: r.name,
  kind: r.kind,
  createdBy: r.created_by,
  createdAt: toIso(r.created_at),
  removedAt: r.removed_at === null ? null : toIso(r.removed_at),
  removedBy: r.removed_by,
});

/** TASK-038 — HolidayStore over Postgres; the triggers and unique index hold the rules. */
export function createPostgresHolidayStore(sql: SqlClient): HolidayStore {
  return {
    async add({ date, name, kind, actorId }) {
      const [row] = await sql.query<Row>(
        `insert into holidays (holiday_date, name, kind, created_by)
         values ($1::date, $2, $3, $4)
         ${RETURNING}`,
        [date, name, kind, actorId],
      );
      return toHoliday(row!);
    },

    remove({ id, actorId }) {
      return sql.transaction(async (tx) => {
        const [current] = await tx.query<{ removed_at: unknown }>(
          `select removed_at from holidays where id = $1 for update`,
          [id],
        );
        if (!current) return { ok: false, reason: "not_found" } as const;
        if (current.removed_at !== null) return { ok: false, reason: "already_removed" } as const;
        // The trigger permits exactly this update, and only before the holiday's date.
        const [row] = await tx.query<Row>(
          `update holidays set removed_at = now(), removed_by = $2 where id = $1 ${RETURNING}`,
          [id, actorId],
        );
        return { ok: true, holiday: toHoliday(row!) } as const;
      });
    },
  };
}
