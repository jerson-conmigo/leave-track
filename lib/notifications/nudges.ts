import { logger } from "@/lib/logger";
import { phtToday } from "@/lib/time";

/**
 * TASK-037 (US-17 AC4, ADR-LeaveTrack-E007) — the daily in-app nudges and the missed-accrual
 * alert. No email: each nudge is an in-app notification plus a `pending` outbox row (delivery
 * is TASK-058). Every rule is a condition on CURRENT state, so a missed run is caught up by the
 * next one; notifications.dedupe_key (unique) makes repeated and overlapping runs harmless.
 */

/** A request pending MORE than this many days reminds its current approver(s). */
export const APPROVAL_NUDGE_AFTER_DAYS = 3;
/** A proposal whose deadline is at most this many hours away reminds the employee (once). */
export const RESOLUTION_NUDGE_WITHIN_HOURS = 24;
/** From this Philippine day of the month, a missing accrual alerts every HR Admin, once per month. */
export const ACCRUAL_DUE_BY_DAY = 2;

export type NudgeResult = {
  approvalReminders: number;
  resolutionReminders: number;
  accrualAlerts: number;
};

/**
 * Persistence port. One atomic unit per run: all three categories commit together or not at
 * all. `now` is injected (tests pin the PHT boundaries); `day` is its Philippine date, the dedupe day.
 */
export interface NudgeStore {
  runNudges(input: { now: Date; day: string; period: string }): Promise<NudgeResult>;
}

export type NudgeDeps = { store: NudgeStore };

/** Philippine date (YYYY-MM-DD) and month start (YYYY-MM-01) of `now` (TASK-065). */
export function nudgeClock(now: Date): { day: string; period: string; dayOfMonth: number } {
  const day = phtToday(now);
  return { day, period: `${day.slice(0, 7)}-01`, dayOfMonth: Number(day.slice(8, 10)) };
}

export async function runNotificationNudges(
  { store }: NudgeDeps,
  { now = new Date() }: { now?: Date } = {},
): Promise<NudgeResult> {
  const { day, period } = nudgeClock(now);
  const result = await store.runNudges({ now, day, period });
  // Counts only — no names or ids in logs.
  logger.info({ event: "notifications.nudges", day, ...result }, "notification nudges run");
  return result;
}
