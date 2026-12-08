import { phtToday } from "@/lib/time";
import { businessDays } from "@/lib/calendar/business-days";
import { holidays } from "@/lib/data/mock/fixtures";

/**
 * TASK-027 — request dates that never go stale. Since the past-start rule (US-16), a request
 * dated "2027-03-01" in a test becomes invalid once that day passes. Tests write REQUEST dates as
 * readable reference dates and wrap them: `future("2027-03-01")` moves the date to the same place
 * relative to (today + 60–66 days, PHT, on the anchor's weekday) as it has relative to 2027-01-01. Spacing between dates is
 * preserved exactly (day counts, overlaps), and the result always lies after the seed's fixed
 * rows (latest: 2027-01-08). Use for request start/end dates only — not timestamps, accrual months
 * or audit filters.
 */
export const REFERENCE_ANCHOR = "2027-01-01";
const DAY_MS = 86_400_000;

/**
 * Today (Philippine date, the business rules' clock) plus `days`, as YYYY-MM-DD. The weekday of the result depends on the day the suite
 * runs, and a request needs a working day (TASK-038): never book a single day or a short range
 * straight from this — go through `mondayOffset` (or move a weekend to Monday) first, or the
 * test fails every Saturday and Sunday (TASK-081).
 */
export function daysFromToday(days: number, now: Date = new Date()): string {
  const today = Date.parse(`${phtToday(now)}T00:00:00Z`); // the app's clock is Manila (TASK-065)
  return new Date(today + days * DAY_MS).toISOString().slice(0, 10);
}

/** A reference date (as written in the test) mapped to a date safely in the future. */
export function future(reference: string, now: Date = new Date()): string {
  const offset = Math.round(
    (Date.parse(`${reference}T00:00:00Z`) - Date.parse(`${REFERENCE_ANCHOR}T00:00:00Z`)) / DAY_MS,
  );
  if (!Number.isFinite(offset)) throw new Error(`future(): not a date: ${reference}`);
  // TASK-038: leave is counted in business days, so a mapped date keeps its REFERENCE weekday
  // ("2027-03-01" stays a Monday). One shift (0–6 days) for every date in a run: spacing between
  // dates is unchanged, and counts no longer depend on the weekday the suite runs on.
  const base = Date.parse(`${daysFromToday(60, now)}T00:00:00Z`);
  const anchorDay = new Date(`${REFERENCE_ANCHOR}T00:00:00Z`).getUTCDay();
  const shift = (anchorDay - new Date(base).getUTCDay() + 7) % 7;
  return daysFromToday(60 + shift + offset, now);
}

/**
 * TASK-038: the business days of [start, end] — the SAME rule the app stores at submission, with
 * the seeded sample holidays (fixtures === seed). Use it for expectations on date-relative ranges,
 * whose weekdays shift with the day the suite runs.
 */
export function workingDays(start: string, end: string): number {
  return businessDays(
    start,
    end,
    holidays.filter((h) => h.removedAt === null).map((h) => h.date),
  );
}

/**
 * The first offset from today, at least `min` days ahead, that lands on a MONDAY (PHT). Ranges
 * `[o, o + 2]` are then always Monday–Wednesday: three working days (none of the seeded sample
 * holidays aside), whatever weekday the suite runs on.
 */
export function mondayOffset(min: number, now: Date = new Date()): number {
  const day = new Date(`${daysFromToday(min, now)}T00:00:00Z`).getUTCDay();
  return min + ((8 - day) % 7);
}
