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
  "submitted" | "approved" | "rejected" | "cancelled" | "payroll_processed";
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
