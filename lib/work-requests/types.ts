import type { WorkClassification } from "@/lib/calendar/classify";

/** TASK-038 Phase B — Holiday / Rest Day Work Requests (ADR-LeaveTrack-E009). */
export const WORK_COMPENSATIONS = ["cto", "cash"] as const;
export type WorkCompensation = (typeof WORK_COMPENSATIONS)[number];
export const WORK_COMPENSATION_LABEL: Record<WorkCompensation, string> = {
  cto: "Convert to paid time off (CTO)",
  cash: "Cash compensation / OT pay",
};

export type WorkRequestStatus = "pending" | "approved" | "rejected" | "cancelled";

export type WorkRequest = {
  id: string;
  userId: string;
  workDate: string; // YYYY-MM-DD
  classification: WorkClassification;
  holidayId: string | null;
  holidayName: string | null; // snapshot at submission
  hours: number;
  compensation: WorkCompensation;
  reason: string;
  status: WorkRequestStatus;
  decidedBy: string | null;
  decidedAt: string | null;
  decisionReason: string | null;
  /** CTO days credited (approved CTO only) = hours ÷ cto_hours_per_day, 2 decimals. */
  ctoDays: number | null;
  createdAt: string;
};

export type PayrollStatus = "approved" | "processed";
export type PayrollRecord = {
  id: string;
  workRequestId: string;
  userId: string;
  workDate: string;
  classification: WorkClassification;
  hours: number;
  status: PayrollStatus;
  processedBy: string | null;
  processedAt: string | null;
  payrollReference: string | null;
  createdAt: string;
};

export type WorkRequestEventAction =
  "submitted" | "approved" | "rejected" | "cancelled" | "payroll_processed" | "conflict_exception"; // TASK-060
export type WorkRequestEvent = {
  id: string;
  workRequestId: string;
  action: WorkRequestEventAction;
  actorId: string | null;
  details: Record<string, unknown>;
  reason: string | null;
  occurredAt: string;
};

/** Read models (repositories). */
export type WorkRequestView = WorkRequest & {
  employeeName: string;
  decidedByName: string | null;
  /**
   * TASK-060 — the employee's live (pending / approved) leave whose CALENDAR range covers the work
   * date, for the approver's non-blocking warning. Set even when the date isn't charged (a weekend
   * or holiday inside business-day leave — the known limitation the warning exists for).
   */
  coveringLeave: {
    leaveType: string;
    startDate: string;
    endDate: string;
    status: "pending" | "approved";
  } | null;
  /** TASK-060 — HR recorded a keep_both exception for this employee and date. */
  hasException: boolean;
  payroll: {
    id: string;
    status: PayrollStatus;
    processedAt: string | null;
    processedByName: string | null;
    payrollReference: string | null;
  } | null;
};
export type WorkRequestEventView = WorkRequestEvent & { actorName: string | null };
export type PayrollRecordView = PayrollRecord & {
  employeeName: string;
  processedByName: string | null;
};

/**
 * TASK-060 — an HR record about a leave / work-request conflict on one employee's date
 * (append-only). `keep_both`: both records may stand (an exception — either submission order);
 * `follow_up`: an EXISTING conflict HR resolves outside the app. Neither changes any request.
 */
export const CONFLICT_DISPOSITIONS = ["keep_both", "follow_up"] as const;
export type ConflictDisposition = (typeof CONFLICT_DISPOSITIONS)[number];
export type ConflictOrigin = "new_conflict" | "existing_conflict";
export type WorkConflictException = {
  id: string;
  userId: string;
  workDate: string;
  disposition: ConflictDisposition;
  origin: ConflictOrigin;
  reason: string;
  leaveRequestId: string | null;
  workRequestId: string | null;
  createdBy: string;
  createdAt: string;
};

/** An existing conflict waiting for HR: a live work request on a date a live leave charged. */
export type OpenConflict = {
  userId: string;
  employeeName: string;
  workDate: string;
  workRequestId: string;
  workStatus: WorkRequestStatus;
  leaveRequestId: string;
  leaveType: string;
  leaveStartDate: string;
  leaveEndDate: string;
  leaveStatus: "pending" | "approved";
};
