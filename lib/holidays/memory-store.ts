import { mockDb } from "@/lib/data/mock/store";
import type { Holiday } from "@/lib/data/types";
import type { HolidayStore } from "@/lib/holidays/store";

const dbError = (code: string, constraint: string, message: string) =>
  Object.assign(new Error(message), { code, constraint });

/** TASK-038 — HolidayStore over the mock DB, with the database's rules (parity-tested). */
export const memoryHolidayStore: HolidayStore = {
  async add({ date, name, kind, actorId }) {
    if (mockDb.holidays.some((h) => h.date === date && h.removedAt === null)) {
      throw dbError("23505", "holidays_live_date_key", "one live holiday per date");
    }
    const holiday: Holiday = {
      id: crypto.randomUUID(),
      date,
      name,
      kind,
      createdBy: actorId,
      createdAt: new Date().toISOString(),
      removedAt: null,
      removedBy: null,
    };
    mockDb.holidays.push(holiday);
    return { ...holiday };
  },

  async remove({ id, actorId, today }) {
    const h = mockDb.holidays.find((x) => x.id === id);
    if (!h) return { ok: false, reason: "not_found" };
    if (h.removedAt !== null) return { ok: false, reason: "already_removed" };
    if (h.date <= today) {
      throw dbError("23514", "holidays_remove_future_only", "holiday already started or passed");
    }
    h.removedAt = new Date().toISOString();
    h.removedBy = actorId;
    return { ok: true, holiday: { ...h } };
  },
};
