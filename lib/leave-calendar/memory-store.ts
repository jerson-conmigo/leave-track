import type { CalendarHoliday } from "@/lib/calendar/day-kind";
import { leaveChargedDates } from "@/lib/calendar/charged-dates";
import { mockDb } from "@/lib/data/mock/store";
import { monthEnd, monthStart, MONTH_RE } from "@/lib/leave-calendar/dates";
import type { CalendarStore } from "@/lib/leave-calendar/store";
import {
  CALENDAR_ENTRY_LIMIT,
  type CalendarEntry,
  type CalendarRaw,
} from "@/lib/leave-calendar/types";
import { scopePeople } from "@/lib/scope/memory";

/**
 * CalendarStore over the in-memory mock DB (TASK-049) — same scope, same fields, same charged
 * dates (the tested TypeScript mirror of leave_charges_date). It copies only the calendar's
 * fields: never a reason, decision note, balance or email.
 */
export const memoryCalendarStore: CalendarStore = {
  async get({ actorId, scope, month, personId = null, limit = CALENDAR_ENTRY_LIMIT }) {
    if (!MONTH_RE.test(month)) throw new RangeError(`Not a YYYY-MM month: ${month}`);
    const everyone = scopePeople(actorId, scope);
    if (everyone.size === 0) {
      return { people: 0, members: [], entries: [], truncated: false, holidays: [] };
    }
    const allowed = personId && everyone.has(personId) ? new Set([personId]) : everyone;
    const members = mockDb.users
      .filter((u) => everyone.has(u.id))
      .map((u) => ({ id: u.id, name: u.name }))
      .sort(
        (a, b) =>
          a.name.toLowerCase().localeCompare(b.name.toLowerCase()) || a.id.localeCompare(b.id),
      );
    const from = monthStart(month);
    const to = monthEnd(month);
    const history = mockDb.holidays.map((h) => ({
      date: h.date,
      createdAt: h.createdAt,
      removedAt: h.removedAt,
    }));
    const nameOf = new Map(mockDb.users.map((u) => [u.id, u.name]));
    const typeOf = new Map(mockDb.leaveTypes.map((t) => [t.id, t.name]));

    const matching = mockDb.leaveRequests
      .filter(
        (r) =>
          allowed.has(r.userId) &&
          !r.isDeleted &&
          (r.status === "pending" || r.status === "approved") &&
          r.startDate <= to &&
          r.endDate >= from,
      )
      .sort(
        (a, b) =>
          a.startDate.localeCompare(b.startDate) ||
          (nameOf.get(a.userId) ?? "")
            .toLowerCase()
            .localeCompare((nameOf.get(b.userId) ?? "").toLowerCase()) ||
          a.id.localeCompare(b.id),
      );

    const entries: CalendarEntry[] = matching.slice(0, limit).map((r) => ({
      requestId: r.id,
      userId: r.userId,
      userName: nameOf.get(r.userId) ?? "Someone",
      leaveType: typeOf.get(r.leaveTypeId)!,
      status: r.status as CalendarEntry["status"],
      startDate: r.startDate,
      endDate: r.endDate,
      days: r.days,
      chargedDates: leaveChargedDates(
        {
          startDate: r.startDate,
          endDate: r.endDate,
          dayCountRule: r.dayCountRule,
          createdAt: r.createdAt,
        },
        history,
      ).filter((d) => d >= from && d <= to),
    }));

    const holidays: CalendarHoliday[] = mockDb.holidays
      .filter((h) => h.removedAt === null && h.date >= from && h.date <= to)
      .sort((a, b) => a.date.localeCompare(b.date))
      .map((h) => ({ date: h.date, name: h.name, kind: h.kind }));

    return {
      people: allowed.size,
      members,
      entries,
      truncated: matching.length > limit,
      holidays,
    } satisfies CalendarRaw;
  },
};
