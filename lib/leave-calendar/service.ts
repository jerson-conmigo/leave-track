import { dayKind } from "@/lib/calendar/day-kind";
import {
  addMonths,
  longDateLabel,
  mondayIndex,
  monthDates,
  monthLabel,
} from "@/lib/leave-calendar/dates";
import type { CalendarStore } from "@/lib/leave-calendar/store";
import {
  CALENDAR_ENTRY_LIMIT,
  type CalendarDay,
  type CalendarView,
  type DayEntry,
} from "@/lib/leave-calendar/types";
import { parseCalendarParams } from "@/lib/leave-calendar/validation";
import type { Role } from "@/lib/data/types";
import { SCOPE_LABEL, SCOPES_FOR_ROLE } from "@/lib/scope/types";
import { phtMonthOf, phtToday } from "@/lib/time";

export type CalendarDeps = { store: CalendarStore; now?: Date; limit?: number };

const byStatusThenName = (a: DayEntry, b: DayEntry) =>
  (a.status === b.status ? 0 : a.status === "approved" ? -1 : 1) ||
  a.name.toLowerCase().localeCompare(b.name.toLowerCase()) ||
  a.requestId.localeCompare(b.requestId);

/**
 * TASK-049 (US-22) — what to draw for this person and month. The scope comes from their ROLE (and
 * an optional `?view=` they may use); a view the role can't open falls back to its default, and
 * the store re-checks it in SQL. `?person=` only NARROWS to someone inside the scope. The month,
 * "today" and the Today link are Philippine dates (lib/time.ts); leave dates are calendar dates.
 * Entries sit on the dates the leave CHARGED (the store reconstructs them from the holiday state
 * at submission); `days` is the stored count, never recounted here.
 */
export async function loadCalendar(
  session: { userId: string; role: Role },
  rawParams: Record<string, unknown>,
  deps: CalendarDeps,
): Promise<CalendarView> {
  const now = deps.now ?? new Date();
  const limit = deps.limit ?? CALENDAR_ENTRY_LIMIT;
  const params = parseCalendarParams(rawParams);
  const available = [...SCOPES_FOR_ROLE[session.role]];
  const scope = params.view && available.includes(params.view) ? params.view : available[0]!;
  const todayMonth = phtMonthOf(now);
  const today = phtToday(now);
  const month = params.month ?? todayMonth;

  const raw = await deps.store.get({
    actorId: session.userId,
    scope,
    month,
    personId: params.person ?? null,
    limit,
  });

  const nameOf = new Map(raw.members.map((m) => [m.id, m.name]));
  const person =
    params.person && nameOf.has(params.person)
      ? { id: params.person, name: nameOf.get(params.person)! }
      : null;

  const holidayByDate = new Map(raw.holidays.map((h) => [h.date, h]));
  const entriesByDate = new Map<string, DayEntry[]>();
  for (const e of raw.entries) {
    const entry: DayEntry = {
      requestId: e.requestId,
      userId: e.userId,
      name: e.userName,
      leaveType: e.leaveType,
      status: e.status,
      startDate: e.startDate,
      endDate: e.endDate,
      days: e.days,
    };
    for (const d of e.chargedDates) {
      const list = entriesByDate.get(d) ?? [];
      list.push(entry);
      entriesByDate.set(d, list);
    }
  }

  const days: CalendarDay[] = monthDates(month).map((date) => {
    const holiday = holidayByDate.get(date);
    return {
      date,
      dayNumber: Number(date.slice(8, 10)),
      label: longDateLabel(date),
      kind: dayKind(date, holidayByDate),
      holiday: holiday ? { name: holiday.name, kind: holiday.kind } : null,
      isToday: date === today,
      entries: (entriesByDate.get(date) ?? []).sort(byStatusThenName),
    };
  });

  // Monday-first weeks, padded with null outside the month.
  const cells: (CalendarDay | null)[] = [
    ...Array.from({ length: mondayIndex(days[0]!.date) }, () => null),
    ...days,
  ];
  while (cells.length % 7 !== 0) cells.push(null);
  const weeks = Array.from({ length: cells.length / 7 }, (_, i) => cells.slice(i * 7, i * 7 + 7));

  const selectedDay =
    params.day && params.day.slice(0, 7) === month
      ? (days.find((d) => d.date === params.day) ?? null)
      : null;

  const subject = person
    ? person.name
    : scope === "me"
      ? "your leave"
      : `${SCOPE_LABEL[scope]}, ${raw.people} ${raw.people === 1 ? "person" : "people"}`;

  return {
    scope,
    availableScopes: available,
    month,
    monthLabel: monthLabel(month),
    prevMonth: addMonths(month, -1),
    nextMonth: addMonths(month, 1),
    todayMonth,
    today,
    layout: params.layout ?? null,
    people: raw.people,
    members: raw.members,
    person,
    weeks,
    days,
    selectedDay,
    entryCount: raw.entries.length,
    truncated: raw.truncated,
    limit,
    empty: raw.entries.length === 0,
    summary: summarise(month, subject, raw.entries, days, raw.truncated, limit),
  };
}

function summarise(
  month: string,
  subject: string,
  entries: { status: string }[],
  days: CalendarDay[],
  truncated: boolean,
  limit: number,
): string {
  if (entries.length === 0) {
    return `${monthLabel(month)}, ${subject}: no approved or pending leave.`;
  }
  const approved = entries.filter((e) => e.status === "approved").length;
  const pending = entries.length - approved;
  const busy = days.filter((d) => d.entries.length > 0).length;
  return (
    `${monthLabel(month)}, ${subject}: ${entries.length} leave ${entries.length === 1 ? "request" : "requests"} ` +
    `(${approved} approved, ${pending} pending) on ${busy} ${busy === 1 ? "day" : "days"}.` +
    (truncated ? ` Showing the first ${limit}; pick a person or your team to narrow it down.` : "")
  );
}
