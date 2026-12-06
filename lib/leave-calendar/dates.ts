/**
 * TASK-049 — calendar-month arithmetic on YYYY-MM / YYYY-MM-DD STRINGS (UTC arithmetic on dates
 * that carry no time zone), so nothing here depends on the host's zone. "Today" comes from
 * lib/time.ts (Philippine date); leave dates are calendar dates and never converted.
 */
export const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];
export const WEEKDAY_NAMES = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];
/** Monday-first column heads (D3). */
export const WEEKDAY_SHORT = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export const MONTH_RE = /^(\d{4})-(0[1-9]|1[0-2])$/;
export const DATE_RE = /^(\d{4})-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;

const pad = (n: number) => String(n).padStart(2, "0");
const utc = (y: number, m0: number, d: number) => Date.UTC(y, m0, d);
const isoOf = (ms: number) => new Date(ms).toISOString().slice(0, 10);

/** `2026-12` → { year, month (1–12) }. */
export function parseMonth(key: string): { year: number; month: number } {
  const m = MONTH_RE.exec(key);
  if (!m) throw new RangeError(`Not a YYYY-MM month: ${key}`);
  return { year: Number(m[1]), month: Number(m[2]) };
}

export function addMonths(key: string, delta: number): string {
  const { year, month } = parseMonth(key);
  const t = utc(year, month - 1 + delta, 1);
  return isoOf(t).slice(0, 7);
}

export const monthStart = (key: string) => `${key}-01`;

/** The last date of the month (handles 28/29/30/31-day months and leap years). */
export function monthEnd(key: string): string {
  const { year, month } = parseMonth(key);
  return isoOf(utc(year, month, 0));
}

export function daysInMonth(key: string): number {
  return Number(monthEnd(key).slice(8, 10));
}

/** Monday = 0 … Sunday = 6 for a YYYY-MM-DD date. */
export function mondayIndex(date: string): number {
  const [y, m, d] = date.split("-").map(Number) as [number, number, number];
  return (new Date(utc(y, m - 1, d)).getUTCDay() + 6) % 7;
}

export function addDays(date: string, delta: number): string {
  const [y, m, d] = date.split("-").map(Number) as [number, number, number];
  return isoOf(utc(y, m - 1, d + delta));
}

/** "December 2026" */
export function monthLabel(key: string): string {
  const { year, month } = parseMonth(key);
  return `${MONTH_NAMES[month - 1]} ${year}`;
}

/** "Wednesday 2 December 2026" — spelled out, never Intl (see accessible-calendar pattern). */
export function longDateLabel(date: string): string {
  const [y, m, d] = date.split("-").map(Number) as [number, number, number];
  return `${WEEKDAY_NAMES[mondayIndex(date)]} ${d} ${MONTH_NAMES[m - 1]} ${y}`;
}

/** Every date of the month, ascending. */
export function monthDates(key: string): string[] {
  return Array.from({ length: daysInMonth(key) }, (_, i) => `${key}-${pad(i + 1)}`);
}
