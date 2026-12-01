import { isWeekend } from "@/lib/calendar/business-days";
import type { DayCountRule } from "@/lib/data/types";

/**
 * TASK-060 (PRD R-12, ADR-LeaveTrack-E010) — the dates a leave request CHARGED, i.e. the days its
 * stored `days` counted. The TypeScript mirror of `public.leave_charges_date` (memory stores,
 * pre-checks); parity is tested.
 *  - calendar-rule leave (before TASK-038): every date in its range;
 *  - business-rule leave: weekdays that were NOT a live holiday when the leave was submitted
 *    (created at or before the leave, not removed by then) — so a holiday added later is still
 *    charged, exactly as the stored count says.
 * Known limitation (decision D1): weekends and holidays inside business-rule leave are never
 * charged, so a work request on one of them is not a conflict (the manager sees a warning).
 */
export type ChargeableLeave = {
  startDate: string;
  endDate: string;
  dayCountRule: DayCountRule;
  createdAt: string;
};
export type HolidayHistory = { date: string; createdAt: string; removedAt: string | null };

const ms = (iso: string) => Date.parse(iso);

export function leaveChargesDate(
  leave: ChargeableLeave,
  date: string,
  holidays: readonly HolidayHistory[],
): boolean {
  if (date < leave.startDate || date > leave.endDate) return false;
  if (leave.dayCountRule === "calendar") return true;
  if (isWeekend(date)) return false;
  const at = ms(leave.createdAt);
  return !holidays.some(
    (h) =>
      h.date === date && ms(h.createdAt) <= at && (h.removedAt === null || ms(h.removedAt) > at),
  );
}

/** Every date in the leave's range that it charged (YYYY-MM-DD, ascending). */
export function leaveChargedDates(
  leave: ChargeableLeave,
  holidays: readonly HolidayHistory[],
): string[] {
  const out: string[] = [];
  const end = Date.parse(`${leave.endDate}T00:00:00Z`);
  for (let t = Date.parse(`${leave.startDate}T00:00:00Z`); t <= end; t += 86_400_000) {
    const d = new Date(t).toISOString().slice(0, 10);
    if (leaveChargesDate(leave, d, holidays)) out.push(d);
  }
  return out;
}
