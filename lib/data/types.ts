/**
 * Domain types — mirror supabase/migrations/20261124000000_init.sql 1:1.
 * View types (…View, …Summary) are the shapes UI components consume; Day 1
 * repositories must return exactly these so components never change.
 */

export const ROLES = ["employee", "manager", "hr_admin"] as const;
export type Role = (typeof ROLES)[number];

export const REQUEST_STATUSES = ["pending", "approved", "rejected", "cancelled"] as const;
export type RequestStatus = (typeof REQUEST_STATUSES)[number];

export const AUDIT_ACTIONS = ["submitted", "approved", "rejected", "cancelled"] as const;
export type AuditAction = (typeof AUDIT_ACTIONS)[number];

/** TASK-038 Phase B: "CTO" — compensatory time off, credited only by approved work requests. */
export const LEAVE_TYPE_NAMES = ["Vacation", "Sick", "Unpaid", "CTO"] as const;
export type LeaveTypeName = (typeof LEAVE_TYPE_NAMES)[number];

/* ── Table rows ─────────────────────────────────────────────────────────── */

export type User = {
  id: string;
  name: string;
  email: string;
  role: Role;
  managerId: string | null;
  /** TASK-043: false = deactivated — can't sign in, decides nothing (no hard delete). */
  isActive: boolean;
  /**
   * TASK-044 (AC2): sessions signed in before this ISO time are refused (set by a password
   * change). Absent / null = never revoked.
   */
  sessionsValidAfter?: string | null;
  /** TASK-045: the name's parts (users.name = first + " " + last, kept by the database). */
  firstName?: string;
  lastName?: string;
};

export type LeaveType = {
  id: string;
  name: LeaveTypeName;
  tracksBalance: boolean;
  /** TASK-027: how many days before today a request of this type may start (Sick 30, others 0). */
  maxBackdateDays: number;
  /**
   * TASK-038 Phase B: false = never accrues (no policy, no monthly accrual) — CTO, whose balance
   * comes only from approved work requests. Logic keys on this attribute, never on the name.
   */
  accrues: boolean;
};

/**
 * TASK-039 — one effective-dated accrual policy version (leave_policy_versions). The ONLY source
 * of accrual rates: resolve "the rate for a month" with lib/policies/rates.ts, never by reading a
 * row directly. Append-only; a version not yet accrued may be withdrawn once.
 */
export type LeavePolicyVersion = {
  id: string;
  userId: string;
  leaveTypeId: string;
  accrualPerMonth: number;
  effectiveFrom: string; // YYYY-MM-01
  createdBy: string | null; // null = baseline (migration / seed)
  createdAt: string;
  withdrawnAt: string | null;
  withdrawnBy: string | null;
};

export type LeaveBalance = {
  id: string;
  userId: string;
  leaveTypeId: string;
  balance: number;
  updatedAt: string; // ISO timestamp
};

export type LeaveRequest = {
  id: string;
  userId: string;
  leaveTypeId: string;
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
  reason: string;
  status: RequestStatus;
  decidedBy: string | null;
  decidedAt: string | null;
  /** Manager's reason for the decision — required when rejected (US-03 AC2), null while pending. */
  decisionReason: string | null;
  isDeleted: boolean;
  createdAt: string;
  /** TASK-028: set when the requester withdrew or cancelled it. */
  cancelledAt?: string | null;
  /**
   * TASK-038: the day count FIXED at submission — business days for new requests, the calendar
   * span for requests that existed before D9 (backfilled). Never recalculated; every reader
   * (balances, approval delta, notifications, audit) uses it.
   */
  days: number;
  dayCountRule: DayCountRule;
};

export type DayCountRule = "calendar" | "business";

/** TASK-038 — one entry of the holiday calendar (HR-managed; one region). */
export const HOLIDAY_KINDS = ["regular", "special_non_working", "company"] as const;
export type HolidayKind = (typeof HOLIDAY_KINDS)[number];
export type Holiday = {
  id: string;
  date: string; // YYYY-MM-DD
  name: string;
  kind: HolidayKind;
  createdBy: string | null; // null = seeded sample
  createdAt: string;
  removedAt: string | null;
  removedBy: string | null;
};
export type HolidayView = Holiday & { createdByName: string | null; removedByName: string | null };

export type AuditLogEntry = {
  id: string;
  leaveRequestId: string;
  actorId: string;
  action: AuditAction;
  occurredAt: string;
};

/** TASK-029 (ADR-E006 §1): why a balance changed. */
export const LEDGER_SOURCES = [
  "opening",
  "approval",
  "accrual",
  "cancellation",
  "recovery",
  "conversion",
  "compensation", // TASK-038 Phase B: a CTO credit from an approved work request
] as const;
export type LedgerSource = (typeof LEDGER_SOURCES)[number];

/** One append-only balance_ledger row: every leave_balances change writes exactly one. */
export type LedgerEntry = {
  id: string;
  userId: string;
  leaveTypeId: string;
  delta: number;
  balanceAfter: number;
  source: LedgerSource;
  /** Unique: the same change can never be recorded twice (e.g. approval:<request id>). */
  sourceKey: string;
  leaveRequestId: string | null;
  /**
   * TASK-059 (M2): the work request a `compensation` (CTO credit) row belongs to — derived from
   * `sourceKey` ('compensation:<id>'), as the database's generated column; null otherwise.
   */
  workRequestId: string | null;
  /** Null = the system (accrual, opening). */
  actorId: string | null;
  occurredAt: string;
};

/* ── View models consumed by components ─────────────────────────────────── */

export type BalanceSummary = {
  leaveType: LeaveType;
  /** Confirmed balance after the last completed accrual; null when the type is not tracked. */
  confirmed: number | null;
  /** Days in pending requests — shown separately, NOT yet deducted (US-02 AC2). */
  pending: number;
  /** confirmed − pending; null when not tracked. */
  available: number | null;
  accrualPerMonth: number | null;
  asOf: string | null;
};

export type LeaveRequestView = {
  id: string;
  leaveType: LeaveTypeName;
  startDate: string;
  endDate: string;
  days: number;
  reason: string;
  status: RequestStatus;
  createdAt: string;
  decidedAt: string | null;
  decidedByName: string | null;
  /** TASK-026 (US-15 AC4): pending → the approver's name or "HR"; null once decided (or if
   *  nobody can decide it). Read from the current org chart, so it follows manager changes. */
  awaiting: string | null;
  /** TASK-028: the requester may withdraw (pending) or cancel (approved, not started yet). */
  cancellable: boolean;
};

/** TASK-028: POST /api/leave-requests/{id}/cancel. */
export type CancelLeaveRequestResult = {
  request: LeaveRequestView;
  /** Days put back on the balance (approved leave of a tracked type); null otherwise. */
  restoredDays: number | null;
};

export type TeamRequestView = LeaveRequestView & {
  employee: Pick<User, "id" | "name" | "email">;
  /**
   * Requester's balance available for THIS request: confirmed minus their OTHER
   * pending requests of the same type. null when the type is not tracked.
   */
  balanceAvailable: number | null;
};

export type AuditEntryView = {
  id: string;
  requestId: string;
  employeeName: string;
  leaveType: LeaveTypeName;
  startDate: string;
  endDate: string;
  days: number;
  action: AuditAction;
  actorName: string;
  occurredAt: string;
  /**
   * TASK-062 (AC4): the request was decided (approved) before it was cancelled — so a
   * `cancelled` event reads "Cancelled"; otherwise it was withdrawn while pending ("Withdrawn").
   */
  requestDecided: boolean;
};

export type AuditFilter = {
  employeeId?: string;
  from?: string; // YYYY-MM-DD, inclusive — compared to the UTC date of occurredAt
  to?: string; // YYYY-MM-DD, inclusive — compared to the UTC date of occurredAt
};

/**
 * Cap of the unpaged `listAudit` and `listResolutionEvents`. The /audit page itself pages both
 * (TASK-050).
 */
export const AUDIT_LOG_LIMIT = 500;

/** Date range for one employee's history — UTC date of the request's createdAt, inclusive. */
export type AuditHistoryFilter = {
  from?: string; // YYYY-MM-DD
  to?: string; // YYYY-MM-DD
};

/**
 * TASK-050 (US-23) — structured list filters. No free-text search (never over reasons). Absent
 * fields don't filter. Request filters use the LEAVE dates (overlap with from–to); the audit
 * filters use the UTC date of the event, as `AuditFilter` always has (TASK-065 owns any change).
 */
export type MyRequestFilter = {
  status?: RequestStatus;
  leaveTypeId?: string;
  from?: string; // YYYY-MM-DD — leave on or after
  to?: string; // YYYY-MM-DD — leave on or before
};
/** The pending approvals queue. `employeeId` only narrows what can_decide already allows. */
export type QueueFilter = {
  employeeId?: string;
  leaveTypeId?: string;
  from?: string;
  to?: string;
};
export type AuditEventFilter = AuditFilter & { leaveTypeId?: string; action?: AuditAction };
export type ResolutionEventFilter = AuditFilter & { leaveTypeId?: string };

export type AuditEvent = {
  action: AuditAction;
  actorId: string;
  actorName: string;
  occurredAt: string;
};

/** One request in an employee's audit history (US-05 AC1). */
export type AuditRequestRecord = LeaveRequestView & {
  decidedBy: { id: string; name: string } | null;
  decisionReason: string | null;
  events: AuditEvent[];
};

/** `data` of GET /api/audit/:userId — full, non-deleted decision history (BR-04). */
export type EmployeeAuditHistory = {
  employee: Pick<User, "id" | "name" | "email" | "role"> & { managerName: string | null };
  requests: AuditRequestRecord[];
};

/**
 * One (user, tracked type) on /policies (TASK-039). `accrualPerMonth` is the rate in effect THIS
 * month (null = none yet, e.g. a first policy scheduled for later); `scheduled` the next live
 * future version; `upcomingRecoveries` the unapplied agreed deductions (TASK-035) used to warn
 * when a new rate would fall below one.
 */
export type PolicyView = {
  id: string; // `${userId}:${leaveTypeId}`
  userId: string;
  userName: string;
  role: Role;
  leaveTypeId: string;
  leaveType: LeaveTypeName;
  accrualPerMonth: number | null;
  scheduled: { versionId: string; accrualPerMonth: number; effectiveFrom: string } | null;
  upcomingRecoveries: { period: string; amount: number }[];
};

/** TASK-039 — one row of a (user, type)'s policy history, newest effective month first. */
export type PolicyVersionView = {
  id: string;
  accrualPerMonth: number;
  effectiveFrom: string;
  createdByName: string | null; // null = baseline
  createdAt: string;
  withdrawnAt: string | null;
  withdrawnByName: string | null;
};

/** TASK-039 — whether the current UTC month can still be chosen as an effective month. */
export type PolicyCalendar = { currentPeriod: string; currentMonthAccrued: boolean };

export type OrgStats = {
  pendingCount: number;
  approvedThisMonth: number;
  employeeCount: number;
};

/** Non-blocking issue returned with a successful submission (US-01 AC3). */
export type SubmitWarning = {
  code: "EXCEEDS_BALANCE";
  message: string;
  requestedDays: number;
  availableDays: number;
};

/** `data` of a successful POST /api/leave-requests (201). */
export type SubmitLeaveRequestResult = {
  request: LeaveRequestView;
  warnings: SubmitWarning[];
};

/** `data` of GET /api/leave-requests?scope=mine — US-02 balance context. */
export type MyLeaveContext = {
  balances: BalanceSummary[];
  requests: LeaveRequestView[];
  /** TASK-050: only when `limit` or `cursor` was sent; null = no older requests. */
  nextCursor?: string | null;
};

/** `data` of GET /api/leave-requests?scope=team — US-04 manager queue. */
export type TeamQueue = {
  requests: TeamRequestView[];
  /** TASK-050: only when `limit` or `cursor` was sent; null = no older requests. */
  nextCursor?: string | null;
};

export type Decision = "approve" | "reject";

/** Non-blocking issue returned with a successful approval (warn, don't block). */
export type DecideWarning = {
  code: "NEGATIVE_BALANCE";
  message: string;
  leaveType: LeaveTypeName;
  balanceAfter: number;
};

/** `data` of a successful POST /api/leave-requests/:id/decision (200). */
export type DecideLeaveRequestResult = {
  request: LeaveRequestView;
  warnings: DecideWarning[];
};

/** Result shape for mutations invoked from the UI (server actions). */
/** One accrued month — the accrual_runs ledger row (TASK-017, ADR-LeaveTrack-E002). */
export type AccrualRun = {
  period: string; // YYYY-MM-01 (UTC month)
  ranAt: string; // ISO timestamp
  trigger: "cron" | "manual";
  usersAccrued: number;
  daysAccrued: number;
  /** Policy rates applied in this run (snapshot), for audit after policy changes. */
  rates: { userId: string; leaveTypeId: string; accrualPerMonth: number }[];
};

/** Result of one accrual job invocation. */
export type AccrualResult = {
  accrued: {
    period: string;
    usersAccrued: number;
    daysAccrued: number;
    recoveriesApplied: number;
    daysRecovered: number;
  }[];
  upToDate: boolean;
  catchUp: boolean;
};

export type ActionResult =
  | { success: true; warnings?: (SubmitWarning | DecideWarning)[] }
  | { success: false; error: { code: string; message: string } };
