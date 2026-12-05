import type { AnalyticsRaw, AnalyticsScope } from "@/lib/analytics/types";

/**
 * Persistence port for analytics (TASK-048). Read-only. The STORE decides who is visible: it
 * derives the allowed people from `actorId`'s own users row and the requested scope — `me` the
 * actor; `team` the actor's direct reports (a manager or HR Admin); `org` everyone (an active HR
 * Admin) — and returns nothing for a scope the actor isn't entitled to.
 */
export interface AnalyticsStore {
  /**
   * `personId` narrows the figures to ONE person — but only a person inside the scope: an id
   * outside it is ignored (never widening, never leaking), so callers need not pre-check it.
   */
  get(input: {
    actorId: string;
    scope: AnalyticsScope;
    year: number;
    personId?: string | null;
  }): Promise<AnalyticsRaw>;
}
