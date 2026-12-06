import type { CalendarRaw, CalendarScope } from "@/lib/leave-calendar/types";

/**
 * Persistence port for the leave calendar (TASK-049). Read-only. The STORE decides who is visible
 * (lib/scope: derived from `actorId`'s own users row and the requested scope; nothing from the
 * caller widens it) and returns an empty result for a scope the actor isn't entitled to.
 */
export interface CalendarStore {
  /**
   * Approved and pending leave overlapping `month` (YYYY-MM) for the people in scope, at most
   * `limit` entries (by start date, then name). `personId` narrows to one person INSIDE the scope;
   * anyone outside it is ignored.
   */
  get(input: {
    actorId: string;
    scope: CalendarScope;
    month: string;
    personId?: string | null;
    limit?: number;
  }): Promise<CalendarRaw>;
}
