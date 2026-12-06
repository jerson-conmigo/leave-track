import { LAST_USABLE_DATE } from "@/lib/calendar/usable-date";

/**
 * TASK-068 — what a click in the leave date picker does. Dates are YYYY-MM-DD ("" = empty), so
 * plain string comparison is calendar order and no time zone is involved.
 *
 * `waiting` = a start is chosen and the next click is taken as the end:
 *  - a day on or after the start completes the range (the same day = a one-day leave);
 *  - an earlier day becomes the new start, still waiting.
 * Otherwise (nothing chosen, or a complete range) any click starts a new selection.
 */
export type RangeState = { start: string; end: string; waiting: boolean };

export function nextRange(state: RangeState, clicked: string): RangeState {
  if (state.waiting && state.start && clicked >= state.start) {
    return { start: state.start, end: clicked, waiting: false };
  }
  // One click already fills both dates, so a one-day leave can be submitted straight away.
  return { start: clicked, end: clicked, waiting: true };
}

/**
 * The last day of the longest request starting on `start` (calendar days, inclusive), or "" when
 * that isn't a four-digit date (TASK-077: never throw, never return something malformed).
 */
export function latestEndFor(start: string, maxDays: number): string {
  const day = new Date(`${start}T00:00:00Z`);
  day.setUTCDate(day.getUTCDate() + maxDays - 1);
  if (Number.isNaN(day.getTime()) || day.getUTCFullYear() > 9999) return "";
  const end = day.toISOString().slice(0, 10);
  // The page accepts nothing after LAST_USABLE_DATE, so don't offer it.
  return start <= LAST_USABLE_DATE && end > LAST_USABLE_DATE ? LAST_USABLE_DATE : end;
}
