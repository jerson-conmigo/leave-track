import type { LeaveTypeName } from "@/lib/data/types";

/**
 * In-app notifications (TASK-030, ADR-LeaveTrack-E007). Written by the SAME transaction as the
 * business change (lib/notifications/postgres.ts, memory.ts); each has an outbox row that TASK-058
 * will deliver by email. Payloads carry names and dates only — rendered as escaped text.
 */
export const NOTIFICATION_TYPES = [
  "request.submitted",
  "request.decided",
  "request.cancelled",
  // TASK-037: in-app nudges and alerts (deduplicated by notifications.dedupe_key)
  "request.reminder",
  "accrual.missed",
  // TASK-038 Phase B: holiday / rest day work requests
  "work_request.submitted",
  "work_request.decided",
  // TASK-060: HR recorded an exception / disposition on a leave ↔ work-request conflict
  "work_request.conflict_exception",
  // TASK-045: identity changes (email / name) and changes HR made to your profile
  "identity_change.requested",
  "identity_change.decided",
  "identity_change.applied",
  // TASK-046: an authenticator app was added to / removed from your account (security alert)
  "security.mfa_changed",
] as const;
export type NotificationType = (typeof NOTIFICATION_TYPES)[number];

/** To the approver(s): someone asked for leave that waits for them. */
export type RequestSubmittedPayload = {
  requestId: string;
  requesterId: string;
  requesterName: string;
  leaveType: LeaveTypeName;
  startDate: string;
  endDate: string;
  days: number;
  /** TASK-084: of `days`, the part beyond the balance (recorded as unpaid). Absent = none. */
  unpaidDays?: number;
};

/** To the requester: their request was decided. */
export type RequestDecidedPayload = {
  requestId: string;
  decision: "approved" | "rejected";
  leaveType: LeaveTypeName;
  startDate: string;
  endDate: string;
  days: number;
  decidedByName: string;
  reason: string | null;
};

/** TASK-028 — to the approver(s): a request was withdrawn, or approved leave cancelled. */
export type RequestCancelledPayload = {
  requestId: string;
  requesterId: string;
  requesterName: string;
  leaveType: LeaveTypeName;
  startDate: string;
  endDate: string;
  days: number;
  wasApproved: boolean;
};

export type Notification =
  | NotificationBase<"request.submitted", RequestSubmittedPayload>
  | NotificationBase<"request.decided", RequestDecidedPayload>
  | NotificationBase<"request.cancelled", RequestCancelledPayload>
  | NotificationBase<"request.reminder", RequestReminderPayload>
  | NotificationBase<"accrual.missed", AccrualMissedPayload>
  | NotificationBase<"work_request.submitted", WorkRequestSubmittedPayload>
  | NotificationBase<"work_request.decided", WorkRequestDecidedPayload>
  | NotificationBase<"work_request.conflict_exception", WorkRequestConflictExceptionPayload>
  | NotificationBase<"identity_change.requested", IdentityChangeRequestedPayload>
  | NotificationBase<"identity_change.decided", IdentityChangeDecidedPayload>
  | NotificationBase<"identity_change.applied", IdentityChangeAppliedPayload>
  | NotificationBase<"security.mfa_changed", MfaChangedPayload>;

/**
 * TASK-046 — to the person: an authenticator app was added or removed (by them), or HR reset
 * their two-step verification. A security alert: if it wasn't them, they contact HR.
 */
export type MfaChangedPayload = { change: "enrolled" | "removed" | "reset" };

/** TASK-045 — to HR Admins: someone asks to change their email or name. */
export type IdentityChangeRequestedPayload = {
  requestId: string;
  kind: "email" | "name";
  employeeId: string;
  employeeName: string;
};
/** TASK-045 — to the person: HR approved (email: confirm next; name: done) or rejected. */
export type IdentityChangeDecidedPayload = {
  requestId: string;
  kind: "email" | "name";
  decision: "approved" | "applied" | "rejected";
  decidedByName: string;
  reason: string | null;
};
/** TASK-045 — to the person: HR changed their name (override) or photo; or the email change completed. */
export type IdentityChangeAppliedPayload = {
  kind: "name" | "photo" | "photo_removed" | "email";
  byName: string | null;
  reason: string | null;
};

/**
 * TASK-060 — to the employee and their manager: HR recorded how a leave / work-request conflict
 * on a date is handled (keep_both: both may stand; follow_up: resolved outside the app).
 */
export type WorkRequestConflictExceptionPayload = {
  exceptionId: string;
  employeeId: string;
  employeeName: string;
  workDate: string;
  disposition: "keep_both" | "follow_up";
  reason: string;
  recordedByName: string;
};

/** TASK-038 Phase B — to whoever may decide it: an employee asks for holiday/rest-day work pay. */
export type WorkRequestSubmittedPayload = {
  workRequestId: string;
  requesterId: string;
  requesterName: string;
  workDate: string;
  classification: string; // WorkClassification
  hours: number;
  compensation: "cto" | "cash";
};

/** TASK-038 Phase B — to the employee: their work request was decided. */
export type WorkRequestDecidedPayload = {
  workRequestId: string;
  workDate: string;
  decision: "approved" | "rejected";
  compensation: "cto" | "cash";
  ctoDays: number | null;
  decidedByName: string;
  reason: string | null;
};

/** TASK-037 — to the CURRENT approver(s): a request has waited more than 3 days. */
export type RequestReminderPayload = RequestSubmittedPayload & {
  /** Whole days since it was submitted (at the nudge run). */
  pendingDays: number;
};

/** TASK-037 — to every HR Admin: this month's accrual hasn't run by the 2nd (B23). */
export type AccrualMissedPayload = {
  period: string; // YYYY-MM-01, the missing month
  lastPeriod: string | null; // the latest month accrued
};

type NotificationBase<T extends NotificationType, P> = {
  id: string;
  recipientId: string;
  type: T;
  payload: P;
  readAt: string | null;
  createdAt: string;
};

export type OutboxEntry = {
  id: string;
  notificationId: string;
  recipientId: string;
  channel: "email";
  idempotencyKey: string;
  payload: Notification["payload"];
  status: "pending" | "sent" | "failed";
  attempts: number;
  nextAttemptAt: string;
  sentAt: string | null;
  createdAt: string;
};

/** Idempotency keys: one per (event, recipient) — duplicates are refused by the database. */
export const submittedKey = (requestId: string, recipientId: string) =>
  `request.submitted:${requestId}:${recipientId}`;
export const decidedKey = (requestId: string) => `request.decided:${requestId}`;
export const cancelledKey = (requestId: string, recipientId: string) =>
  `request.cancelled:${requestId}:${recipientId}`;

/**
 * TASK-037 — nudge dedupe keys (notifications.dedupe_key, unique). Also used as the outbox
 * idempotency key. `day` is the UTC date (YYYY-MM-DD) of the run.
 */
export const requestReminderKey = (requestId: string, approverId: string, day: string) =>
  `request.reminder:${requestId}:${approverId}:${day}`;
/** Once per HR Admin per UTC month: a new month gets a new key (TASK-037 correction). */
export const accrualMissedKey = (period: string, hrId: string) =>
  `accrual.missed:${period.slice(0, 7)}:${hrId}`;
