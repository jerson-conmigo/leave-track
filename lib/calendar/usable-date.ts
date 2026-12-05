/**
 * TASK-077 — which dates the leave request PAGE computes with. A date box can hold a year like
 * 20271 (which crashed the page), 9999 (which stalled it) or a half-typed 0202. This is a display
 * guard only: the server's validation is unchanged.
 */
const MIN_YEAR = 1900;
const MAX_YEAR = 2999;
export const LAST_USABLE_DATE = `${MAX_YEAR}-12-31`;
/** Longer ranges aren't counted day by day; the maximum-length message covers them. */
const MAX_COUNTED_DAYS = 1100;

/** The value if it is a real YYYY-MM-DD between 1900 and 2999, otherwise "" (as if empty). */
export function usableDate(value: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!m) return "";
  const year = Number(m[1]);
  if (year < MIN_YEAR || year > MAX_YEAR) return "";
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value) ? value : "";
}

/** Both arguments are usable dates. */
export function isTooLongToCount(start: string, end: string): boolean {
  return (Date.parse(end) - Date.parse(start)) / 86_400_000 + 1 > MAX_COUNTED_DAYS;
}
