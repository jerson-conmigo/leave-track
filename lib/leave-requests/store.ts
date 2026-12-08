import type { DayCountRule, LeaveRequest, LeaveType } from "@/lib/data/types";
import type { Approver } from "@/lib/leave-requests/approver";

/** Validated input for a new request. `userId` always comes from the session. */
export type NewLeaveRequest = {
  userId: string;
  leaveTypeId: string;
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
  reason: string;
  /** TASK-038: the day count computed by the service at submission — stored, never recounted. */
  days: number;
  dayCountRule: DayCountRule;
  /**
   * How a TRACKED leave type treats a request beyond the balance. Inside the insert transaction,
   * under the balance row lock, the store works out `available` = confirmed − the PAID days of the
   * user's other pending requests, then:
   *  - "floor" (TASK-059, a non-accruing type such as CTO): refuses when `days` exceeds it;
   *  - "split" (TASK-084, an accruing type): stores the excess as `unpaidDays` on the request and
   *    refuses only when nothing is available at all.
   * A refusal is an InsufficientBalanceError and nothing is written. Undefined = untracked type.
   */
  balanceRule?: "floor" | "split";
};

/** The in-transaction balance check refused a request (nothing was written). */
export class InsufficientBalanceError extends Error {
  /** Available before this request: confirmed − the paid days of the OTHER pending requests. */
  constructor(readonly available: number) {
    super("insufficient balance");
  }
}

export type Requester = {
  id: string;
  name: string;
  /** Who may decide this person's requests (TASK-026, BR-10); null = nobody → submit is 409. */
  approver: Approver;
};

/**
 * Raw inputs for the balance check. TASK-038: each pending request carries the day count STORED
 * at its submission (business days, or the calendar span for pre-D9 requests).
 */
export type BalanceContext = {
  /** Confirmed balance (0 when no balance row exists). */
  confirmed: number;
  /**
   * The user's other pending, non-deleted requests of this leave type. TASK-084: `days` is the
   * PAID part (days − unpaid_days) — the days the request holds back from the balance.
   */
  pending: { days: number }[];
};

/** Persistence port for submitting a leave request (TASK-011). */
export interface SubmitStore {
  getLeaveType(id: string): Promise<LeaveType | null>;
  getRequester(userId: string): Promise<Requester | null>;
  getBalanceContext(userId: string, leaveTypeId: string): Promise<BalanceContext>;
  /** TASK-027: does `userId` have a pending/approved (not deleted) request overlapping
   *  [startDate, endDate], any leave type? A friendly pre-check — the database's exclusion
   *  constraint is the atomic guarantee. */
  hasOverlap(userId: string, startDate: string, endDate: string): Promise<boolean>;
  /**
   * TASK-060 (PRD R-12): the first of `dates` (the days the new request would charge) on which
   * the employee has a live holiday / rest day work request without an HR keep_both exception.
   * A friendly pre-check — the database trigger (leave_requests_work_conflict) is the guarantee.
   */
  findWorkConflict(userId: string, dates: readonly string[]): Promise<string | null>;
  /** TASK-040: HR's maximum request length in calendar days (default 90) — for new requests. */
  getMaxRequestDays(): Promise<number>;
  /** TASK-038: LIVE holiday dates (YYYY-MM-DD) in [startDate, endDate] — for businessDays. */
  getHolidayDates(startDate: string, endDate: string): Promise<string[]>;
  /** Inserts the pending request AND its `submitted` audit row atomically (BR-04). */
  /**
   * Insert the request and its `submitted` audit row in one transaction — ONLY if the requester
   * still has an eligible approver (checked in the same transaction). Null = no approver: nothing
   * was written (TASK-026 AC3).
   */
  insertRequestWithAudit(input: NewLeaveRequest): Promise<LeaveRequest | null>;
}

export type DecideInput = {
  requestId: string;
  /** Always the session manager — never from the request body. */
  /** The deciding user (manager or HR Admin); eligibility is checked by the store (can_decide). */
  actorId: string;
  decision: "approve" | "reject";
  reason: string | undefined;
};

export type DecideOutcome =
  | {
      ok: true;
      request: LeaveRequest;
      leaveType: LeaveType;
      employee: { id: string; name: string; email: string };
      /** Who decided (the actor). */
      decidedBy: { id: string; name: string };
      days: number;
      /** Balance after the decrement; null when no balance changed (reject / untracked). */
      balanceAfter: number | null;
    }
  | { ok: false; reason: "not_found" | "own_request" | "not_report" | "already_decided" }
  /**
   * TASK-059 (M1): approving would take a NON-ACCRUING balance (CTO) below zero. Nothing was
   * written — the request stays pending. No override exists for these types (D-6, decided).
   */
  | {
      ok: false;
      reason: "insufficient_balance";
      employeeName: string;
      leaveTypeName: string;
      available: number;
      requested: number;
    };

/** Persistence port for manager decisions (TASK-014). */
export interface DecideStore {
  /**
   * In ONE transaction: scoped + status-guarded update, balance decrement on
   * approve (tracked types only, that request's own leave type), and the
   * decision audit row. Nothing is written when the outcome is not ok.
   */
  decideWithAudit(input: DecideInput): Promise<DecideOutcome>;
}

/** TASK-028 — withdraw (pending) or cancel (approved, not started) the ACTOR's own request. */
export type CancelInput = {
  requestId: string;
  /** The session user — only the requester may cancel (checked in the statement itself). */
  actorId: string;
  /** Today (UTC, YYYY-MM-DD): approved leave can be cancelled only while start_date > today. */
  today: string;
};

export type CancelOutcome =
  | {
      ok: true;
      request: LeaveRequest;
      leaveType: LeaveType;
      wasApproved: boolean;
      /** Days put back on the balance; null when nothing was restored (pending / untracked). */
      restoredDays: number | null;
    }
  | { ok: false; reason: "not_found" | "not_yours" | "not_cancellable" | "started" };

export interface CancelStore {
  cancelWithAudit(input: CancelInput): Promise<CancelOutcome>;
}
