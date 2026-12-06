import type { Holiday } from "@/lib/data/types";
import type { AddHolidayInput } from "@/lib/holidays/validation";

/**
 * TASK-038 persistence port — the only writer of `holidays`. Integrity is the database's:
 * one live holiday per date (23505 holidays_live_date_key), append-only history
 * (holidays_append_only), removal only before the date (holidays_remove_future_only). The
 * memory store raises the same SQLSTATE + constraint names.
 */
export interface HolidayStore {
  add(input: AddHolidayInput & { actorId: string }): Promise<Holiday>;
  remove(input: {
    id: string;
    actorId: string;
    today: string;
  }): Promise<
    { ok: true; holiday: Holiday } | { ok: false; reason: "not_found" | "already_removed" }
  >;
}
