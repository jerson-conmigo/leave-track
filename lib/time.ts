/**
 * Time conventions (TASK-049, ADR-LeaveTrack-E016, ARCH D19):
 *  - TIMESTAMPS (created_at, decided_at, audit events …) are stored in UTC and DISPLAYED in
 *    Philippine Time (`Asia/Manila`, UTC+8, no daylight saving since 1978), labelled "PHT".
 *  - DATE-ONLY values (start_date, end_date, holiday dates: YYYY-MM-DD) are calendar dates and are
 *    NEVER converted — lib/format.ts formatDate / formatDateRange treat them as such.
 *  - BUSINESS-RULE CLOCKS (TASK-065) are Philippine dates too: past-start, cancel-before-start,
 *    accrual months, audit date filters and month stats, nudges and the Analytics ledger cutoffs
 *    all use `phtToday` / `phtDateOf` / `phtMonthOf` / `phtMonthBounds`, and their SQL twins use
 *    `public.pht_date(timestamptz)` — the SAME +08:00 shift. What stays UTC is wire formats
 *    (ISO "…Z" strings) and instant-to-instant comparisons; see ADR-E016.
 *
 * Pure (no Date.now(), no host-timezone reads): PHT calendar dates are computed with a fixed
 * +08:00 shift and formatting passes an explicit time zone, so server-rendered output is the same
 * whatever the host's TZ and on the client (no hydration mismatch).
 */
export const APP_TIME_ZONE = "Asia/Manila";
/** Appended by us: Intl would print "GMT+8" for this zone. */
export const APP_TIME_ZONE_LABEL = "PHT";

/** Asia/Manila is a fixed UTC+8 (the Philippines has had no DST since 1978). */
export const PHT_OFFSET_MS = 8 * 60 * 60 * 1000;

function instantMs(instant: Date | string): number {
  const ms = typeof instant === "string" ? Date.parse(instant) : instant.getTime();
  if (Number.isNaN(ms)) throw new RangeError(`Invalid time value: ${String(instant)}`);
  return ms;
}

/** The Philippine calendar date (YYYY-MM-DD) of an instant — any offset in, PHT date out. */
export function phtDateOf(instant: Date | string): string {
  return new Date(instantMs(instant) + PHT_OFFSET_MS).toISOString().slice(0, 10);
}

/** Today's Philippine calendar date. */
export function phtToday(now: Date = new Date()): string {
  return phtDateOf(now);
}

/** The Philippine calendar month (YYYY-MM) containing `now`. */
export function phtMonthOf(now: Date = new Date()): string {
  return phtToday(now).slice(0, 7);
}

/** [start, end) of the PHT calendar month containing `now`, as UTC instants (ISO strings). */
export function phtMonthBounds(now: Date = new Date()): [string, string] {
  const [y, m] = phtMonthOf(now).split("-").map(Number) as [number, number];
  const at = (month: number) => new Date(Date.UTC(y, month, 1) - PHT_OFFSET_MS).toISOString();
  return [at(m - 1), at(m)];
}

/** Inclusive PHT-date range check of an instant; missing bounds are open. */
export function withinPhtDays(instant: Date | string, from?: string, to?: string): boolean {
  const day = phtDateOf(instant);
  return (!from || day >= from) && (!to || day <= to);
}

/**
 * Node's ICU and browser ICU disagree on Unicode spaces (U+2009 around dashes, U+202F before
 * AM/PM); client components render on both sides, so any difference is a hydration error (#418).
 */
const UNICODE_SPACES = /[   -   　]/g;
export const plainSpaces = (s: string) => s.replace(UNICODE_SPACES, " ");

const phtDateTimeFmt = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
  hour: "numeric",
  minute: "2-digit",
  timeZone: APP_TIME_ZONE,
});

const phtDateFmt = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: APP_TIME_ZONE,
});

/**
 * "Dec 3, 2026" — the Philippine DATE of an actual timestamp (a deadline, a submission time, the
 * last accrual run). For date-only values (YYYY-MM-DD leave and holiday dates) use formatDate:
 * those are calendar dates and are never converted.
 */
export function formatPhtDate(iso: string): string {
  return plainSpaces(phtDateFmt.format(new Date(instantMs(iso))));
}

/** "Nov 18, 2026, 5:12 PM PHT" — an actual timestamp, shown in Philippine Time. */
export function formatPhtDateTime(iso: string): string {
  return `${plainSpaces(phtDateTimeFmt.format(new Date(instantMs(iso))))} ${APP_TIME_ZONE_LABEL}`;
}
