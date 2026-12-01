import { isWeekend } from "@/lib/calendar/business-days";
import type { HolidayKind } from "@/lib/data/types";
import { HOLIDAY_KIND_LABEL } from "@/lib/holidays/validation";

/**
 * TASK-060 (TASK-061 AC2/AC3, moved) — how a calendar day counts for leave: a working day is
 * counted; a weekend or a live holiday is NOT counted but stays selectable as part of a range.
 * Same rule as businessDays (so the calendar can't disagree with the count).
 */
export type DayKind = "working" | "weekend" | "holiday";

/** TASK-061: what the leave form knows about a live holiday (no HR metadata — audit L2). */
export type CalendarHoliday = { date: string; name: string; kind: HolidayKind };

/** A weekend wins over a holiday on the same day (it isn't counted either way). */
export function dayKind(isoDate: string, holidays: { has(date: string): boolean }): DayKind {
  if (isWeekend(isoDate)) return "weekend";
  return holidays.has(isoDate) ? "holiday" : "working";
}

/** The accessible suffix a day button carries ("" for a working day). */
export function dayKindLabel(kind: DayKind): string {
  if (kind === "weekend") return "weekend, not counted as a leave day";
  if (kind === "holiday") return "holiday, not counted as a leave day";
  return "";
}

/** Local-midnight Date ⇄ YYYY-MM-DD, without time-zone drift (the calendar works in local time). */
export function isoToLocalDate(iso: string): Date {
  const [y, m, d] = iso.split("-").map(Number) as [number, number, number];
  return new Date(y, m - 1, d);
}
export function localDateToIso(date: Date): string {
  const p = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${p(date.getMonth() + 1)}-${p(date.getDate())}`;
}

// Spelled out (not Intl) so the accessible name is identical in every browser and in tests.
const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const MONTHS = [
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
const longDate = (d: Date) =>
  `${WEEKDAYS[d.getDay()]} ${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;

/**
 * The day button's accessible name: "Today, Wednesday 2 December 2026, selected, weekend, not
 * counted as a leave day". The visible number appears as its own word (WCAG 2.5.3 label in name).
 */
export function dayButtonLabel(
  date: Date,
  kind: DayKind,
  flags: { today?: boolean; selected?: boolean },
  /** TASK-061 (AC1): the holiday's name and type, when `kind` is "holiday". */
  holiday?: Pick<CalendarHoliday, "name" | "kind"> | null,
): string {
  return [
    `${flags.today ? "Today, " : ""}${longDate(date)}`,
    flags.selected ? "selected" : "",
    kind === "holiday" && holiday
      ? `holiday: ${holiday.name} (${HOLIDAY_KIND_LABEL[holiday.kind]}), not counted as a leave day`
      : dayKindLabel(kind),
  ]
    .filter(Boolean)
    .join(", ");
}
