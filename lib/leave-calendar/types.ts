import type { CalendarHoliday, DayKind } from "@/lib/calendar/day-kind";
import type { LeaveTypeName } from "@/lib/data/types";
import type { ViewScope } from "@/lib/scope/types";

/**
 * TASK-049 (US-22) — the leave calendar. Approved and pending leave only. NOTHING PRIVATE lives in
 * these types: no reason, no decision note, no balance, no email — and the stores select only the
 * fields below (tests/leave-calendar/privacy.test.ts pins both the SQL and the output).
 */
export type CalendarScope = ViewScope;
export type CalendarStatus = "pending" | "approved";

/** The most entries one month returns (D4); more is reported as `truncated`. */
export const CALENDAR_ENTRY_LIMIT = 500;
/** Entries a wide-screen grid cell lists before "+N more" (the day detail shows them all). */
export const GRID_ENTRIES_PER_DAY = 3;

/** One leave request that touches the month. */
export type CalendarEntry = {
  requestId: string;
  userId: string;
  userName: string;
  leaveType: LeaveTypeName;
  status: CalendarStatus;
  startDate: string;
  endDate: string;
  /** The stored day count of the WHOLE request — authoritative; never recounted from the dates. */
  days: number;
  /**
   * The dates of THIS month the leave actually CHARGED (YYYY-MM-DD, ascending): reconstructed with
   * the holiday state at submission (leave_charges_date / leaveChargedDates), so a holiday added
   * later never removes a charged day.
   */
  chargedDates: string[];
};

export type CalendarMember = { id: string; name: string };

/** What a store returns. */
export type CalendarRaw = {
  /** People the entries cover: the scope, or just the chosen person (0 = not entitled). */
  people: number;
  /** EVERYONE in the viewer's scope (the person picker), by name. */
  members: CalendarMember[];
  entries: CalendarEntry[];
  /** More than the limit overlapped the month; only the first `limit` (by start date) are here. */
  truncated: boolean;
  /** Live holidays in the month — date, name and kind only (no HR metadata). */
  holidays: CalendarHoliday[];
};

export type CalendarLayout = "grid" | "list";

/** One entry on one day. */
export type DayEntry = {
  requestId: string;
  userId: string;
  name: string;
  leaveType: LeaveTypeName;
  status: CalendarStatus;
  startDate: string;
  endDate: string;
  days: number;
};

export type CalendarDay = {
  /** YYYY-MM-DD */
  date: string;
  dayNumber: number;
  /** Mon–Sun, spelled out ("Wednesday 2 December 2026"). */
  label: string;
  kind: DayKind;
  /** Today's live holiday on this date, if any (shown as text, not colour). */
  holiday: { name: string; kind: CalendarHoliday["kind"] } | null;
  isToday: boolean;
  /** Approved first, then pending, then by name. */
  entries: DayEntry[];
};

/** What the page draws. */
export type CalendarView = {
  scope: CalendarScope;
  availableScopes: CalendarScope[];
  /** YYYY-MM */
  month: string;
  monthLabel: string;
  prevMonth: string;
  nextMonth: string;
  /** The Philippine month and date NOW (for "Today" and the highlight). */
  todayMonth: string;
  today: string;
  /** The `?layout=` override; null = automatic (list on mobile, grid on wider screens). */
  layout: CalendarLayout | null;
  people: number;
  members: CalendarMember[];
  person: CalendarMember | null;
  /** Monday-first weeks; a null cell pads days outside the month. */
  weeks: (CalendarDay | null)[][];
  /** Every day of the month, in order (the list and the day detail read these). */
  days: CalendarDay[];
  /** The day chosen with `?day=` (inside this month), for the detail panel. */
  selectedDay: CalendarDay | null;
  entryCount: number;
  truncated: boolean;
  limit: number;
  empty: boolean;
  /** Plain-language summary of the month (the text alternative). */
  summary: string;
};
