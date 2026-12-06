import type { WorkClassification } from "@/lib/calendar/classify";
import type { HolidayKind } from "@/lib/data/types";
import type {
  OpenConflict,
  PayrollRecord,
  WorkCompensation,
  WorkConflictException,
  WorkRequest,
} from "@/lib/work-requests/types";

export type NewWorkRequest = {
  userId: string; // from the session, never the body
  workDate: string;
  classification: WorkClassification;
  holidayId: string | null;
  holidayName: string | null;
  hours: number;
  compensation: WorkCompensation;
  reason: string;
};

export type DecideOutcome =
  | { ok: true; request: WorkRequest; payroll: PayrollRecord | null }
  | { ok: false; reason: "not_found" | "own_request" | "not_report" | "already_decided" };

export type CancelOutcome =
  | { ok: true; request: WorkRequest }
  | { ok: false; reason: "not_found" | "not_yours" | "not_pending" };

export type ProcessOutcome =
  | { ok: true; record: PayrollRecord }
  | { ok: false; reason: "not_found" | "own_record" | "already_processed" };

/**
 * TASK-038 Phase B persistence port. Each method is ONE transaction:
 *  - insert: request + `submitted` event + approvers' notifications, only while the employee has
 *    an approver (TASK-026); one live request per date (unique index → 409);
 *  - decide: a status-guarded, can_decide-scoped update (a repeat/concurrent decision matches no
 *    row), then for CTO the CTO balance + ledger row in one statement (key compensation:<id>), or
 *    for cash the payroll record (unique per request), then the event and the notification;
 *  - cancel: the employee's own pending request → cancelled + event;
 *  - process: payroll record approved → processed (HR, never their own) + event.
 * The memory store mirrors every rule and raises the same SQLSTATE + constraint names.
 */
/** TASK-060: the leave that blocks a work date, as the employee is told about it. */
export type ChargingLeave = {
  leaveType: string;
  startDate: string;
  endDate: string;
  status: "pending" | "approved";
};

export interface WorkRequestStore {
  /** The LIVE holiday on `date` (Phase A calendar), or null. */
  getHolidayOn(date: string): Promise<{ id: string; name: string; kind: HolidayKind } | null>;
  /** cto_hours_per_day (D-1); null when not configured → CTO approval is refused. */
  getCtoHoursPerDay(): Promise<number | null>;
  /**
   * TASK-060 (PRD R-12): the employee's live leave that CHARGES `date` (business days as of its
   * submission), unless HR recorded a keep_both exception for that date — a friendly pre-check;
   * the trigger work_requests_leave_conflict is the guarantee.
   */
  findChargingLeave(userId: string, date: string): Promise<ChargingLeave | null>;
  insertWithAudit(input: NewWorkRequest): Promise<WorkRequest | null>;
  decideWithAudit(input: {
    id: string;
    actorId: string;
    decision: "approve" | "reject";
    reason: string | null;
    ctoHoursPerDay: number | null;
  }): Promise<DecideOutcome>;
  cancelWithAudit(input: { id: string; actorId: string }): Promise<CancelOutcome>;
  processPayrollWithAudit(input: {
    recordId: string;
    actorId: string;
    payrollReference: string | null;
  }): Promise<ProcessOutcome>;
  /**
   * TASK-060 — in ONE transaction: the append-only exception / disposition record, a
   * `conflict_exception` event on the linked work request (if any), and notifications to the
   * employee and their manager (never the HR Admin who recorded it). The database (trigger
   * work_conflict_exceptions_valid + constraints) enforces HR-only, not-own, matching records,
   * a live record to resolve and one per employee/date/disposition; the memory store mirrors it.
   */
  recordConflictException(input: NewConflictException): Promise<WorkConflictException>;
  /** TASK-060 — existing conflicts with no HR record yet (any disposition), oldest date first. */
  listOpenConflicts(): Promise<OpenConflict[]>;
}

export type NewConflictException = Omit<WorkConflictException, "id" | "createdAt">;
