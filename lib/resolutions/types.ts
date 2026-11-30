import type { LeaveTypeName } from "@/lib/data/types";

/**
 * TASK-032 (US-09, ADR-LeaveTrack-E006) — negative-balance resolutions. HR proposes how a
 * deficit is resolved: converted to Unpaid and/or recovered from future accruals. This task
 * covers PROPOSING; accepting, declining, expiry, recovery and conversion are TASK-033–036.
 */
export const OPEN_RESOLUTION_STATUSES = ["proposed", "declined"] as const;
export type ResolutionStatus =
  "proposed" | "accepted" | "declined" | "expired" | "withdrawn" | "superseded" | "finalized";

/** A tracked balance below zero with no open resolution — HR's "Needs proposal" list. */
export type ResolutionQueueRow = {
  userId: string;
  userName: string;
  leaveTypeId: string;
  leaveType: LeaveTypeName;
  balance: number;
  deficit: number;
  /** Days accrued per month for this person and type (0 = recovery not possible). */
  accrualPerMonth: number;
};

export type ResolutionView = {
  id: string;
  userId: string;
  userName: string;
  leaveType: LeaveTypeName;
  status: ResolutionStatus;
  deficit: number;
  unpaidDays: number;
  recoveryDays: number;
  monthlyDeduction: number | null;
  recoveryStartPeriod: string | null;
  recoveryMonths: number | null;
  respondBy: string;
  proposedByName: string;
  proposedAt: string;
  // TASK-033
  proposalNumber: number;
  unpaidApplied: number | null;
  recoveryApplied: number | null;
  responseReason: string | null;
  finalReason: string | null;
  /** The deadline has passed (responses are refused even before the expiry job runs). */
  expired: boolean;
};

/** Memory-store rows (mirror the SQL tables). */
export type MockResolution = {
  id: string;
  userId: string;
  leaveTypeId: string;
  status: ResolutionStatus;
  deficitAtProposal: number;
  unpaidDaysProposed: number;
  recoveryDaysProposed: number;
  recoveryStartPeriod: string | null;
  recoveryMonths: number | null;
  respondBy: string;
  proposalNumber: number;
  proposedBy: string;
  proposedAt: string;
  closedAt: string | null;
  // TASK-033
  supersedesId: string | null;
  unpaidDaysApplied: number | null;
  recoveryDaysApplied: number | null;
  responseReason: string | null;
  decidedBy: string | null;
  finalReason: string | null;
};

/** TASK-033 — the recovery schedule rows (mirrors balance_recoveries). */
export type MockRecovery = {
  id: string;
  resolutionId: string;
  period: string;
  amount: number;
  appliedAt: string | null;
};

export type MockResolutionEvent = {
  id: string;
  resolutionId: string;
  action: string;
  actorId: string | null;
  balanceBefore: number | null;
  balanceAfter: number | null;
  details: Record<string, unknown>;
  occurredAt: string;
};

/** Monthly recovery amount, 2 decimals (D-1). The last month absorbs rounding (TASK-034). */
export function monthlyDeduction(recoveryDays: number, months: number): number {
  return Math.round((recoveryDays / months) * 100) / 100;
}

export type ResolutionGroup = "awaiting" | "declined" | "history";
export const RESOLUTION_GROUP_STATUSES: Record<ResolutionGroup, ResolutionStatus[]> = {
  awaiting: ["proposed"],
  declined: ["declined"],
  history: ["accepted", "expired", "withdrawn", "superseded", "finalized"],
};

/** TASK-036 — one month of an employee's recovery schedule (balance page, US-12 AC3). */
export type RecoveryScheduleRow = {
  resolutionId: string;
  leaveType: LeaveTypeName;
  period: string; // YYYY-MM-01
  amount: number;
  appliedAt: string | null; // null = upcoming
};

export const RESOLUTION_EVENT_ACTIONS = [
  "proposed",
  "accepted",
  "declined",
  "expired",
  "withdrawn",
  "superseded",
  "finalized",
  "recovery_applied",
  "reminder_sent",
] as const;
export type ResolutionEventAction = (typeof RESOLUTION_EVENT_ACTIONS)[number];

/**
 * TASK-036 — one balance_resolution_events row for the HR audit report (AC2). `actorName`
 * null = the system (expiry, accrual). Amounts are normalised from `details`: for proposed
 * the proposal, for accepted/expired/finalized what was APPLIED, for recovery_applied the
 * month's deduction.
 */
export type ResolutionEventView = {
  id: string;
  resolutionId: string;
  employeeName: string;
  leaveType: LeaveTypeName;
  action: ResolutionEventAction;
  actorName: string | null;
  balanceBefore: number | null;
  balanceAfter: number | null;
  unpaidDays: number | null;
  recoveryDays: number | null;
  deductedDays: number | null;
  period: string | null; // the recovery month (recovery_applied)
  reason: string | null;
  occurredAt: string;
};
