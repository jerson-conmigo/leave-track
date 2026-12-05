/**
 * TASK-038 (D9, ADR-LeaveTrack-E008) — THE day-counting rule for leave: business days are
 * Monday–Friday that are not a live holiday (Philippine national or company; one region).
 * Pure and client-safe: the server uses it at submission (both stores) and the request form uses
 * it for its preview, with the same holiday dates, so the two can't disagree. The result is
 * STORED on the request (leave_requests.days); every later reader uses the stored value.
 */

const DAY_MS = 86_400_000;

function utc(isoDate: string): number {
  const [y, m, d] = isoDate.slice(0, 10).split("-").map(Number) as [number, number, number];
  return Date.UTC(y, m - 1, d);
}

/** Saturday or Sunday (UTC, date-only). */
export function isWeekend(isoDate: string): boolean {
  const day = new Date(utc(isoDate)).getUTCDay();
  return day === 0 || day === 6;
}

/**
 * Business days in [startDate, endDate], inclusive. `holidays` are YYYY-MM-DD dates of LIVE
 * holidays (removed ones excluded by the caller); a holiday on a weekend changes nothing.
 * 0 when the range is empty or has no working day.
 */
export function businessDays(
  startDate: string,
  endDate: string,
  holidays: Iterable<string>,
): number {
  const off = new Set(holidays);
  let count = 0;
  for (let t = utc(startDate); t <= utc(endDate); t += DAY_MS) {
    const iso = new Date(t).toISOString().slice(0, 10);
    if (!isWeekend(iso) && !off.has(iso)) count++;
  }
  return count;
}

/** TASK-060: the business DATES in [startDate, endDate] — the days a new request charges. */
export function businessDates(
  startDate: string,
  endDate: string,
  holidays: Iterable<string>,
): string[] {
  const off = new Set(holidays);
  const out: string[] = [];
  for (let t = utc(startDate); t <= utc(endDate); t += DAY_MS) {
    const iso = new Date(t).toISOString().slice(0, 10);
    if (!isWeekend(iso) && !off.has(iso)) out.push(iso);
  }
  return out;
}
