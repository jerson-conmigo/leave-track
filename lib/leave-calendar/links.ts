import type { CalendarLayout, CalendarScope, CalendarView } from "@/lib/leave-calendar/types";

/**
 * TASK-049 — the calendar's navigation is plain links, so the page works without JS. One place
 * builds them, so the month, view, person and layout always travel together (and nothing else).
 */
export type CalendarLinkState = {
  scope: CalendarScope;
  month: string;
  personId?: string | null;
  layout?: CalendarLayout | null;
  day?: string | null;
};

export function calendarHref(state: CalendarLinkState): string {
  const q = new URLSearchParams();
  q.set("view", state.scope);
  q.set("month", state.month);
  if (state.personId) q.set("person", state.personId);
  if (state.layout) q.set("layout", state.layout);
  if (state.day) q.set("day", state.day);
  return `/calendar?${q.toString()}`;
}

/** The view's own state, with changes (a different month, no day, another layout …). */
export function hrefFor(view: CalendarView, change: Partial<CalendarLinkState> = {}): string {
  return calendarHref({
    scope: view.scope,
    month: view.month,
    personId: view.person?.id ?? null,
    layout: view.layout,
    day: null,
    ...change,
  });
}
