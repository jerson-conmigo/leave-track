import type { CalendarStatus, CalendarView } from "@/lib/leave-calendar/types";

/**
 * TASK-083 (ADR-LeaveTrack-E021) — what FullCalendar draws, built from the same view the page
 * always had (so scope, privacy and Philippine dates are decided in ONE place, lib/leave-calendar).
 * One all-day event per person per CHARGED day: weekends, holidays and days a request did not
 * charge carry nothing, exactly as the old grid. Dates are plain `YYYY-MM-DD` strings and the
 * calendar runs in UTC, so no offset can move a day. NOTHING PRIVATE: no reason, no note.
 */
export type CalendarEvent = {
  id: string;
  title: string;
  start: string;
  allDay: true;
  extendedProps: {
    requestId: string;
    name: string;
    leaveType: string;
    status: CalendarStatus;
    /** Position in the day's own order (approved first, then pending, then name). */
    order: number;
  };
};

export type CalendarHolidayNote = { name: string; kind: string };

export function toCalendarEvents(view: Pick<CalendarView, "days">): CalendarEvent[] {
  return view.days.flatMap((day) =>
    day.entries.map((e, order) => ({
      id: `${e.requestId}:${day.date}`,
      title: e.name,
      start: day.date,
      allDay: true as const,
      extendedProps: {
        requestId: e.requestId,
        name: e.name,
        leaveType: e.leaveType,
        status: e.status,
        order,
      },
    })),
  );
}

/** Date → holiday, for the day cells (shown as words). */
export function holidaysByDate(
  view: Pick<CalendarView, "days">,
): Record<string, CalendarHolidayNote> {
  return Object.fromEntries(view.days.filter((d) => d.holiday).map((d) => [d.date, d.holiday!]));
}
