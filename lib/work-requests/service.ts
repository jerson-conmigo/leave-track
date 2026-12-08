import { AppError } from "@/lib/api/errors";
import type { Session } from "@/lib/auth/session";
import { classifyWorkDate } from "@/lib/calendar/classify";
import { daysBefore } from "@/lib/data/dates";
import { phtToday } from "@/lib/time";
import { formatDateRange } from "@/lib/format";
import { logger } from "@/lib/logger";
import type { WorkRequestStore } from "@/lib/work-requests/store";
import type { PayrollRecord, WorkRequest } from "@/lib/work-requests/types";
import {
  DecideWorkRequestSchema,
  ProcessPayrollSchema,
  SubmitWorkRequestSchema,
  WORK_REQUEST_MAX_DAYS_BACK,
} from "@/lib/work-requests/validation";

export type WorkRequestDeps = { store: WorkRequestStore; now?: Date };

const invalid = (issues: { message: string }[] | undefined, fallback: string) =>
  new AppError("VALIDATION_ERROR", issues?.[0]?.message ?? fallback);

/**
 * TASK-038 Phase B (US-25) — an employee who worked on a weekend/rest day or holiday asks for CTO
 * or cash. The classification comes from the weekday and the LIVE holiday on that date, never
 * from the body; an ordinary working day is refused. One live request per date (database).
 */
export async function submitWorkRequest(
  session: Pick<Session, "userId">,
  rawInput: unknown,
  { store, now = new Date() }: WorkRequestDeps,
): Promise<{ request: WorkRequest }> {
  const parsed = SubmitWorkRequestSchema.safeParse(rawInput);
  if (!parsed.success) throw invalid(parsed.error.issues, "Invalid work request.");
  const input = parsed.data;
  const today = phtToday(now);
  if (input.workDate > today) {
    throw new AppError("VALIDATION_ERROR", "You can only ask for work you've already done.");
  }
  if (input.workDate < daysBefore(today, WORK_REQUEST_MAX_DAYS_BACK)) {
    throw new AppError(
      "VALIDATION_ERROR",
      `Submit within ${WORK_REQUEST_MAX_DAYS_BACK} days of the work date.`,
    );
  }
  const holiday = await store.getHolidayOn(input.workDate);
  const classification = classifyWorkDate(input.workDate, holiday);
  if (!classification) {
    throw new AppError(
      "VALIDATION_ERROR",
      "That date is an ordinary working day. Work requests are for weekends, rest days and holidays.",
    );
  }
  // TASK-060 (PRD R-12): not on a day your leave charges (business days as of its submission).
  // Business-day counting does NOT make a leave day eligible for work compensation.
  const leave = await store.findChargingLeave(session.userId, input.workDate);
  if (leave) {
    throw new AppError(
      "VALIDATION_ERROR",
      `You're on ${leave.status} ${leave.leaveType} leave that day (${formatDateRange(leave.startDate, leave.endDate)}). A day can't be both leave and claimed work — if you were called in, ask HR to record an exception.`,
    );
  }
  const request = await store.insertWithAudit({
    userId: session.userId,
    workDate: input.workDate,
    classification,
    holidayId: holiday?.id ?? null,
    holidayName: holiday?.name ?? null,
    hours: input.hours,
    compensation: input.compensation,
    reason: input.reason,
  });
  if (!request) {
    throw new AppError(
      "CONFLICT",
      "There's no one to approve your request yet. Contact HR to have an approver assigned.",
    );
  }
  logger.info(
    { event: "work_request.submitted", id: request.id, userId: session.userId, classification },
    "work request submitted",
  );
  return { request };
}

/**
 * Approve or reject (TASK-026 routing). CTO approval credits the CTO balance exactly once; cash
 * approval creates exactly one payroll record. A missing cto_hours_per_day refuses CTO approval.
 */
export async function decideWorkRequest(
  session: Pick<Session, "userId">,
  id: string,
  rawInput: unknown,
  { store }: WorkRequestDeps,
): Promise<{ request: WorkRequest; payroll: PayrollRecord | null }> {
  const parsed = DecideWorkRequestSchema.safeParse(rawInput);
  if (!parsed.success) throw invalid(parsed.error.issues, "Invalid decision.");
  const input = parsed.data;
  const perDay = input.decision === "approve" ? await store.getCtoHoursPerDay() : null;
  const outcome = await store
    .decideWithAudit({
      id,
      actorId: session.userId,
      decision: input.decision,
      reason: input.decision === "reject" ? input.reason : null,
      ctoHoursPerDay: perDay,
    })
    .catch((e: unknown) => {
      // cto_days can't be computed without the setting → the row check refuses it.
      if ((e as { constraint?: string }).constraint === "work_requests_cto_days") {
        throw new AppError(
          "CONFLICT",
          "CTO can't be credited until HR sets the hours per CTO day. Contact HR.",
        );
      }
      throw e;
    });
  if (!outcome.ok) {
    if (outcome.reason === "not_found")
      throw new AppError("NOT_FOUND", "That work request doesn't exist.");
    if (outcome.reason === "own_request")
      throw new AppError("FORBIDDEN", "You can't decide your own work request.");
    if (outcome.reason === "not_report")
      throw new AppError("NOT_FOUND", "That work request doesn't exist.");
    throw new AppError("CONFLICT", "That work request has already been decided.");
  }
  logger.info(
    { event: "work_request.decided", id, by: session.userId, status: outcome.request.status },
    "work request decided",
  );
  return outcome;
}

/** The employee withdraws their own pending request. */
export async function cancelWorkRequest(
  session: Pick<Session, "userId">,
  id: string,
  { store }: WorkRequestDeps,
): Promise<{ request: WorkRequest }> {
  const outcome = await store.cancelWithAudit({ id, actorId: session.userId });
  if (!outcome.ok) {
    if (outcome.reason === "not_found")
      throw new AppError("NOT_FOUND", "That work request doesn't exist.");
    if (outcome.reason === "not_yours")
      throw new AppError("FORBIDDEN", "Only the employee can withdraw it.");
    throw new AppError("CONFLICT", "Only a pending work request can be withdrawn.");
  }
  return { request: outcome.request };
}

/**
 * HR Admin (D-8) marks a cash compensation record processed, once, with an optional payroll
 * reference — never their own. Nothing is calculated here: payroll applies the treatment.
 */
export async function processPayrollRecord(
  session: Pick<Session, "userId" | "role">,
  recordId: string,
  rawInput: unknown,
  { store }: WorkRequestDeps,
): Promise<{ record: PayrollRecord }> {
  if (session.role !== "hr_admin") {
    throw new AppError("FORBIDDEN", "Only HR Admins can process payroll records.");
  }
  const parsed = ProcessPayrollSchema.safeParse(rawInput ?? {});
  if (!parsed.success) throw invalid(parsed.error.issues, "Invalid payroll reference.");
  const outcome = await store.processPayrollWithAudit({
    recordId,
    actorId: session.userId,
    payrollReference: parsed.data.payrollReference ?? null,
  });
  if (!outcome.ok) {
    if (outcome.reason === "not_found")
      throw new AppError("NOT_FOUND", "That payroll record doesn't exist.");
    if (outcome.reason === "own_record")
      throw new AppError("FORBIDDEN", "You can't process your own compensation.");
    throw new AppError("CONFLICT", "That record has already been processed.");
  }
  return { record: outcome.record };
}
