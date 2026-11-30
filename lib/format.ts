/**
 * Formatting helpers. All date math is done in UTC on YYYY-MM-DD strings so
 * server and client render identically (no hydration mismatch).
 */

const DAY_MS = 24 * 60 * 60 * 1000;

function toUtc(isoDate: string): number {
  const [y, m, d] = isoDate.slice(0, 10).split("-").map(Number);
  return Date.UTC(y ?? 1970, (m ?? 1) - 1, d ?? 1);
}

/**
 * Inclusive CALENDAR-day span between two YYYY-MM-DD dates. TASK-038 (D9): leave is counted in
 * BUSINESS days (lib/calendar/business-days.ts) and stored on the request at submission; this
 * span is only for the calendar-based 90-day maximum and for pre-TASK-038 (calendar) requests.
 */
export function calendarDays(startDate: string, endDate: string): number {
  const diff = Math.round((toUtc(endDate) - toUtc(startDate)) / DAY_MS);
  return diff < 0 ? 0 : diff + 1;
}

const dateFmt = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});

const dateTimeFmt = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
  hour: "numeric",
  minute: "2-digit",
  timeZone: "UTC",
  timeZoneName: "short",
});

/**
 * Node's ICU and browser ICU disagree on Unicode spaces (e.g. Node emits
 * U+2009 around the range dash and U+202F before AM/PM; Chrome emits U+0020).
 * Client components render on both sides, so a mismatch is a React hydration
 * error (#418). Normalise every Unicode space to a plain space.
 */
const unicodeSpaces = /[  -   　]/g;
const plain = (s: string) => s.replace(unicodeSpaces, " ");

export function formatDate(iso: string): string {
  return plain(dateFmt.format(new Date(toUtc(iso))));
}

export function formatDateTime(iso: string): string {
  return plain(dateTimeFmt.format(new Date(iso)));
}

export function formatDateRange(startDate: string, endDate: string): string {
  if (startDate === endDate) return formatDate(startDate);
  return plain(dateFmt.formatRange(new Date(toUtc(startDate)), new Date(toUtc(endDate))));
}

/** Day count without unit: 11 · 1.5 · 0.25 (max two decimals, no trailing zero). */
export function formatDayNumber(days: number): string {
  return Number.isInteger(days) ? String(days) : days.toFixed(2).replace(/0$/, "");
}

export function formatDays(days: number): string {
  const n = formatDayNumber(days);
  return `${n} ${days === 1 ? "day" : "days"}`;
}

export function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

const monthFmt = new Intl.DateTimeFormat("en-US", {
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

/** "2027-01-01" → "January 2027" (TASK-032 recovery periods; UTC, so no off-by-one month). */
export function formatMonth(period: string): string {
  return plain(monthFmt.format(new Date(toUtc(period))));
}

/**
 * TASK-036: time left to respond, for the proposal countdown. Computed on the SERVER at
 * request time and passed down as text, so it can never differ between server and client
 * render (hydration #418). Whole days are rounded down; under a day says so.
 */
export function formatTimeLeft(deadlineIso: string, now: Date = new Date()): string {
  const ms = Date.parse(deadlineIso) - now.getTime();
  if (ms <= 0) return "deadline passed";
  const days = Math.floor(ms / 86_400_000);
  if (days === 0) return "less than a day left";
  return `${days} ${days === 1 ? "day" : "days"} left`;
}
