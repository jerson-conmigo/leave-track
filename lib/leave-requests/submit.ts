import { AppError } from "@/lib/api/errors";
import type { Session } from "@/lib/auth/session";
import type { SubmitLeaveRequestResult } from "@/lib/data/types";
import { daysBefore } from "@/lib/data/dates";
import { phtToday } from "@/lib/time";
import type { ActionLimiter } from "@/lib/rate-limit/action-limits";
import { toRequestView } from "@/lib/data/views";
import { businessDates, businessDays } from "@/lib/calendar/business-days";
import { formatDays } from "@/lib/format";
import type { Notifier } from "@/lib/leave-requests/notifier";
import { InsufficientBalanceError, type SubmitStore } from "@/lib/leave-requests/store";
import { logger } from "@/lib/logger";
import {
  leaveRequestSchema,
  OVERLAP_MESSAGE,
  WORK_CONFLICT_MESSAGE,
} from "@/lib/validation/leave-request";

export type SubmitDeps = {
  store: SubmitStore;
  notifier: Notifier;
  /** TASK-027: the clock for the past-start rule (tests inject one; default: now). */
  now?: Date;
  /** TASK-041: per-person limit on submissions; wired in getSubmitDeps(). */
  limiter?: ActionLimiter;
};

export const NO_APPROVER_MESSAGE =
  "There's no one to approve your request yet. Contact HR to have an approver assigned.";

/**
 * Submit a leave request (US-01). Shared by POST /api/leave-requests and the
 * form's server action.
 *  - Validates with the same schema as the form; nothing is written on failure (AC2).
 *  - Days beyond the available balance become unpaid on the request (TASK-084) — the balance
 *    never goes below zero; untracked types (Unpaid) are never balance-checked (US-08 AC2).
 *  - The request and its `submitted` audit row are written atomically.
 *  - The manager is notified after commit (AC1); a notification failure never
 *    undoes a submitted request.
 */
export async function submitLeaveRequest(
  session: Pick<Session, "userId">,
  rawInput: unknown,
  { store, notifier, now = new Date(), limiter }: SubmitDeps,
): Promise<SubmitLeaveRequestResult> {
  await limiter?.("submit", session.userId); // before any work (TASK-041, AC2)
  // TASK-040: validated against HR's current maximum (new requests only).
  const parsed = leaveRequestSchema(await store.getMaxRequestDays()).safeParse(rawInput);
  if (!parsed.success) {
    throw new AppError("VALIDATION_ERROR", parsed.error.issues[0]?.message ?? "Invalid request.");
  }
  const input = parsed.data;

  const leaveType = await store.getLeaveType(input.leaveTypeId);
  if (!leaveType) throw new AppError("VALIDATION_ERROR", "Choose a valid leave type.");

  const requester = await store.getRequester(session.userId);
  if (!requester) throw new AppError("UNAUTHENTICATED", "Your session is no longer valid.");
  // TASK-026 AC3 (BR-10): never create a request nobody can decide.
  const { approver } = requester;
  if (!approver) throw new AppError("CONFLICT", NO_APPROVER_MESSAGE);

  // TASK-027 (BR-13, ARCH D10): no start before today (PHT, TASK-065) minus the type's allowance — keyed on
  // the attribute, never the type's name. The database trigger enforces the same window.
  const earliest = daysBefore(phtToday(now), leaveType.maxBackdateDays);
  if (input.startDate < earliest) {
    throw new AppError(
      "VALIDATION_ERROR",
      leaveType.maxBackdateDays === 0
        ? "Start date can't be in the past."
        : `${leaveType.name} leave can start at most ${leaveType.maxBackdateDays} days ago.`,
    );
  }
  // No overlap with your own pending/approved requests (any type). A racing duplicate is still
  // refused by the database's exclusion constraint (mapped to the same 400 by toAppError).
  if (await store.hasOverlap(session.userId, input.startDate, input.endDate)) {
    throw new AppError("VALIDATION_ERROR", OVERLAP_MESSAGE);
  }

  // TASK-038 (D9): business days (Mon–Fri minus live holidays) — computed ONCE here and stored.
  const holidayDates = await store.getHolidayDates(input.startDate, input.endDate);
  const days = businessDays(input.startDate, input.endDate, holidayDates);
  if (days === 0) {
    throw new AppError(
      "VALIDATION_ERROR",
      "These dates have no working days (only weekends or holidays). Choose dates that include a working day.",
    );
  }
  // TASK-060 (PRD R-12): no day this leave CHARGES may be claimed as live holiday / rest day work
  // (unless HR recorded a keep_both exception). The database trigger is the race-proof backstop.
  const charged = businessDates(input.startDate, input.endDate, holidayDates);
  if (await store.findWorkConflict(session.userId, charged)) {
    throw new AppError("VALIDATION_ERROR", WORK_CONFLICT_MESSAGE);
  }
  // TASK-038 (D-6) / TASK-059: the one message for a non-accruing overdraw — from the pre-check
  // below and from the store's in-transaction re-check.
  const floorError = (available: number) =>
    new AppError(
      "VALIDATION_ERROR",
      `You're requesting ${formatDays(days)} but have ${formatDays(Math.max(available, 0))} of ${leaveType.name} available. ${leaveType.name} can't go below zero.`,
    );
  // TASK-084: nothing left of an accruing type — there is nothing to split, so ask for Unpaid.
  const nothingLeftError = () =>
    new AppError(
      "VALIDATION_ERROR",
      `You have no ${leaveType.name} leave available. Choose Unpaid leave for these days instead.`,
    );
  let balanceRule: "floor" | "split" | undefined;
  if (leaveType.tracksBalance) {
    const { confirmed, pending } = await store.getBalanceContext(session.userId, leaveType.id);
    // `pending` holds only each request's PAID days (TASK-084): its unpaid part reserves nothing.
    const available = confirmed - pending.reduce((sum, p) => sum + p.days, 0);
    // TASK-038 (D-6): a non-accruing balance (CTO) only holds credits already earned by approved
    // holiday / rest day work, so it can't be overdrawn — blocked. Keyed on the attribute, never
    // the name. TASK-084: an accruing balance never goes below zero either — the days beyond it
    // are recorded as unpaid on the request instead (the store works out how many, under the lock).
    if (!leaveType.accrues) {
      if (days > available) throw floorError(available);
      balanceRule = "floor";
    } else {
      if (available <= 0) throw nothingLeftError();
      balanceRule = "split";
    }
  }

  let request: Awaited<ReturnType<SubmitStore["insertRequestWithAudit"]>>;
  try {
    request = await store.insertRequestWithAudit({
      userId: session.userId, // never from the request body
      leaveTypeId: leaveType.id,
      startDate: input.startDate,
      endDate: input.endDate,
      reason: input.reason,
      days,
      dayCountRule: "business",
      // TASK-059 (M1) / TASK-084: the atomic re-check and split — a concurrent submission can't
      // spend the same days.
      balanceRule,
    });
  } catch (e) {
    if (e instanceof InsufficientBalanceError) {
      throw leaveType.accrues ? nothingLeftError() : floorError(e.available);
    }
    throw e;
  }
  // The approver vanished between the check and the insert (org-chart change): nothing written.
  if (!request) throw new AppError("CONFLICT", NO_APPROVER_MESSAGE);

  try {
    await notifier.leaveRequestSubmitted({
      requestId: request.id,
      employee: { id: requester.id, name: requester.name },
      approver,
      leaveType: leaveType.name,
      startDate: request.startDate,
      endDate: request.endDate,
      days,
      unpaidDays: request.unpaidDays,
    });
  } catch (error) {
    logger.error({ err: error, requestId: request.id }, "approver notification failed");
  }

  logger.info(
    {
      requestId: request.id,
      userId: session.userId,
      leaveType: leaveType.name,
      days,
      unpaidDays: request.unpaidDays,
    },
    "leave request submitted",
  );

  const awaiting = approver.kind === "manager" ? approver.name : "HR";
  return { request: toRequestView(request, leaveType.name, null, awaiting) };
}
