import { leaveChargesDate } from "@/lib/calendar/charged-dates";
import { mockDb } from "@/lib/data/mock/store";
import type { LeaveRequest } from "@/lib/data/types";

/**
 * TASK-060 — the in-memory mirror of the leave ↔ work-request conflict rule (the database's
 * `leave_charges_date` + `leave_work_conflict_guard`). Shared by the memory stores and the mock
 * repository so they can't disagree.
 */
const isLive = (status: string) => status === "pending" || status === "approved";

/** HR let both records stand for this employee and date. */
export function hasKeepBothException(userId: string, workDate: string): boolean {
  return mockDb.workConflictExceptions.some(
    (e) => e.userId === userId && e.workDate === workDate && e.disposition === "keep_both",
  );
}

/** Does this leave request CHARGE `date` (business days as of its submission)? */
export function memoryLeaveCharges(
  leave: Pick<LeaveRequest, "startDate" | "endDate" | "dayCountRule" | "createdAt">,
  date: string,
): boolean {
  return leaveChargesDate(leave, date, mockDb.holidays);
}

/** The employee's live leave that charges `date` (ignoring exceptions), if any. */
export function memoryChargingLeave(userId: string, date: string): LeaveRequest | null {
  return (
    mockDb.leaveRequests.find(
      (r) => r.userId === userId && isLive(r.status) && !r.isDeleted && memoryLeaveCharges(r, date),
    ) ?? null
  );
}

/** The employee's live leave whose CALENDAR range covers `date` — for the manager's warning. */
export function memoryCoveringLeave(userId: string, date: string): LeaveRequest | null {
  return (
    mockDb.leaveRequests.find(
      (r) =>
        r.userId === userId &&
        isLive(r.status) &&
        !r.isDeleted &&
        r.startDate <= date &&
        r.endDate >= date,
    ) ?? null
  );
}

/** First date of a live work request that a NEW leave would charge, without a keep_both. */
export function memoryWorkConflictFor(
  leave: Pick<LeaveRequest, "userId" | "startDate" | "endDate" | "dayCountRule" | "createdAt">,
): string | null {
  return (
    mockDb.workRequests
      .filter(
        (w) =>
          w.userId === leave.userId &&
          isLive(w.status) &&
          memoryLeaveCharges(leave, w.workDate) &&
          !hasKeepBothException(leave.userId, w.workDate),
      )
      .map((w) => w.workDate)
      .sort()[0] ?? null
  );
}
