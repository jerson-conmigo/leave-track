import { z } from "zod";
import { ERROR_STATUS, type ErrorCode } from "@/lib/api/errors";
import { AUDIT_ACTIONS, LEAVE_TYPE_NAMES, REQUEST_STATUSES, ROLES } from "@/lib/data/types";

/**
 * Response schemas of the HTTP API (TASK-057) — the runtime description of what the route
 * handlers return, used to generate the OpenAPI document (lib/api/openapi.ts). They mirror the
 * TypeScript types in lib/data/types.ts field for field; tests/api/openapi.test.ts asserts the
 * inferred types are EQUAL to those types (a type change without a schema change fails the
 * typecheck) and tests/api/contract.test.ts validates real handler responses against them.
 * Validation only — nothing here changes what the routes do.
 */

const isoDate = z.iso.date().describe("Date, YYYY-MM-DD");
const isoTimestamp = z.iso.datetime({ offset: true }).describe("ISO 8601 timestamp");

export const ErrorCodeSchema = z.enum(Object.keys(ERROR_STATUS) as [ErrorCode, ...ErrorCode[]]);

/** Every non-2xx response: exactly { success: false, error: { code, message } }. */
export const ErrorEnvelopeSchema = z.object({
  success: z.literal(false),
  error: z.object({ code: ErrorCodeSchema, message: z.string() }),
});

/** Every 2xx API response (except the raw OpenAPI document): { success: true, data }. */
export const successEnvelope = <T extends z.ZodType>(data: T) =>
  z.object({ success: z.literal(true), data });

export const HealthSchema = z.object({
  status: z.literal("ok"),
  env: z.enum(["development", "staging", "production"]),
  version: z.string().describe('Short commit SHA, or "dev"'),
  timestamp: isoTimestamp,
});

export const LeaveTypeSchema = z.object({
  id: z.uuid(),
  name: z.enum(LEAVE_TYPE_NAMES),
  tracksBalance: z.boolean(),
  maxBackdateDays: z
    .number()
    .int()
    .describe("Days before today a request of this type may start (Sick 30, others 0)"),
  accrues: z.boolean().describe("false = never accrues (CTO, credited by approved work requests)"),
});

export const BalanceSummarySchema = z.object({
  leaveType: LeaveTypeSchema,
  confirmed: z.number().nullable().describe("Null for leave types that don't track a balance"),
  pending: z.number(),
  available: z.number().nullable(),
  accrualPerMonth: z.number().nullable(),
  asOf: isoTimestamp.nullable().describe("Date of the last accrual run, if any"),
});

export const LeaveRequestViewSchema = z.object({
  id: z.uuid(),
  leaveType: z.enum(LEAVE_TYPE_NAMES),
  startDate: isoDate,
  endDate: isoDate,
  days: z.number(),
  reason: z.string(),
  status: z.enum(REQUEST_STATUSES),
  createdAt: isoTimestamp,
  decidedAt: isoTimestamp.nullable(),
  decidedByName: z.string().nullable(),
  cancellable: z.boolean().describe("You may withdraw (pending) or cancel (approved, not started)"),
  awaiting: z
    .string()
    .nullable()
    .describe(
      "Pending: the approver's name, or \"HR\" for an HR Admin's request; null once decided",
    ),
});

export const TeamRequestViewSchema = LeaveRequestViewSchema.extend({
  employee: z.object({ id: z.uuid(), name: z.string(), email: z.string() }),
  balanceAvailable: z.number().nullable(),
});

/** TASK-050: present only when `limit` or `cursor` was sent. */
const nextCursor = z
  .string()
  .nullable()
  .optional()
  .describe("Only with `limit` or `cursor`: send it back for older requests; null = none left");

export const MyLeaveContextSchema = z.object({
  balances: z.array(BalanceSummarySchema),
  requests: z.array(LeaveRequestViewSchema),
  nextCursor,
});

export const TeamQueueSchema = z.object({
  requests: z.array(TeamRequestViewSchema),
  nextCursor,
});

export const SubmitWarningSchema = z.object({
  code: z.literal("EXCEEDS_BALANCE"),
  message: z.string(),
  requestedDays: z.number(),
  availableDays: z.number(),
});

export const SubmitLeaveRequestResultSchema = z.object({
  request: LeaveRequestViewSchema,
  warnings: z.array(SubmitWarningSchema),
});

export const DecideWarningSchema = z.object({
  code: z.literal("NEGATIVE_BALANCE"),
  message: z.string(),
  leaveType: z.enum(LEAVE_TYPE_NAMES),
  balanceAfter: z.number(),
});

export const DecideLeaveRequestResultSchema = z.object({
  request: LeaveRequestViewSchema,
  warnings: z.array(DecideWarningSchema),
});

export const AuditEventSchema = z.object({
  action: z.enum(AUDIT_ACTIONS),
  actorId: z.uuid(),
  actorName: z.string(),
  occurredAt: isoTimestamp,
});

export const AuditRequestRecordSchema = LeaveRequestViewSchema.extend({
  decidedBy: z.object({ id: z.uuid(), name: z.string() }).nullable(),
  decisionReason: z.string().nullable(),
  events: z.array(AuditEventSchema),
});

export const EmployeeAuditHistorySchema = z.object({
  employee: z.object({
    id: z.uuid(),
    name: z.string(),
    email: z.string(),
    role: z.enum(ROLES),
    managerName: z.string().nullable(),
  }),
  requests: z.array(AuditRequestRecordSchema),
});

export const AccrualResultSchema = z.object({
  accrued: z.array(
    z.object({
      period: isoDate.describe("Month accrued, YYYY-MM-01 (UTC)"),
      usersAccrued: z.number(),
      daysAccrued: z.number(),
      recoveriesApplied: z
        .number()
        .int()
        .describe("Scheduled recovery deductions applied this month (TASK-035)"),
      daysRecovered: z.number().describe("Total days deducted by those recoveries"),
    }),
  ),
  upToDate: z.boolean(),
  catchUp: z.boolean(),
});

const epochSeconds = z.number().int().describe("Unix time, seconds");

/** POST /api/session/heartbeat (TASK-025). Mirrors SessionTiming (lib/auth/session.ts). */
export const SessionTimingSchema = z.object({
  idleExpiresAt: epochSeconds,
  absoluteExpiresAt: epochSeconds.describe(
    "The 8-hour limit since sign-in; activity never moves it",
  ),
  idleTimeoutSeconds: z.number().int(),
  warningSeconds: z.number().int(),
  heartbeatIntervalSeconds: z.number().int(),
});

/** POST /api/notifications/read (TASK-030). */
export const MarkReadResultSchema = z.object({
  updated: z.number().int().describe("How many of your unread notifications were marked read"),
});

/** POST /api/leave-requests/{id}/cancel (TASK-028). Mirrors CancelLeaveRequestResult. */
export const CancelLeaveRequestResultSchema = z.object({
  request: LeaveRequestViewSchema,
  restoredDays: z.number().nullable(),
});

/** POST /api/resolutions (TASK-032). Mirrors ResolutionView. */
export const ResolutionViewSchema = z.object({
  id: z.uuid(),
  userId: z.uuid(),
  userName: z.string(),
  leaveType: z.enum(LEAVE_TYPE_NAMES),
  status: z.enum([
    "proposed",
    "accepted",
    "declined",
    "expired",
    "withdrawn",
    "superseded",
    "finalized",
  ]),
  deficit: z.number().describe("Days below zero when proposed"),
  unpaidDays: z.number(),
  recoveryDays: z.number(),
  monthlyDeduction: z.number().nullable().describe("recoveryDays ÷ recoveryMonths, 2 decimals"),
  recoveryStartPeriod: z.string().nullable().describe("First month of recovery (YYYY-MM-01)"),
  recoveryMonths: z.number().int().nullable(),
  respondBy: z.string().describe("The employee's deadline (ISO 8601), fixed at proposal"),
  proposedByName: z.string(),
  proposedAt: z.string(),
  proposalNumber: z.number().int().describe("1, or 2 for HR's one re-proposal"),
  unpaidApplied: z.number().nullable().describe("Days converted when applied (clamped)"),
  recoveryApplied: z.number().nullable().describe("Days recovered when applied (clamped)"),
  responseReason: z.string().nullable().describe("The employee's reason for declining"),
  finalReason: z.string().nullable().describe("HR's reason for a final decision"),
  expired: z.boolean().describe("The deadline has passed while still proposed"),
});
/** POST /api/resolutions and the TASK-033 transitions. */
export const ProposeResolutionResultSchema = z.object({ resolution: ResolutionViewSchema });

/** GET/POST /api/jobs/resolution-expiry (TASK-034). Mirrors ResolutionExpiryResult. */
/** TASK-038 Phase B — holiday / rest day work requests and payroll records. */
const workClassification = z.enum([
  "rest_day",
  "regular_holiday",
  "special_non_working_holiday",
  "company_holiday",
  "rest_day_regular_holiday",
  "rest_day_special_holiday",
  "rest_day_company_holiday",
]);
export const WorkRequestSchema = z.object({
  id: z.uuid(),
  userId: z.uuid(),
  workDate: isoDate,
  classification: workClassification.describe(
    "Derived by the server from the weekday + holiday calendar",
  ),
  holidayId: z.uuid().nullable(),
  holidayName: z.string().nullable(),
  hours: z.number(),
  compensation: z.enum(["cto", "cash"]),
  reason: z.string(),
  status: z.enum(["pending", "approved", "rejected", "cancelled"]),
  decidedBy: z.uuid().nullable(),
  decidedAt: z.string().nullable(),
  decisionReason: z.string().nullable(),
  ctoDays: z.number().nullable().describe("CTO days credited (approved CTO only)"),
  createdAt: z.string(),
});
export const PayrollRecordSchema = z.object({
  id: z.uuid(),
  workRequestId: z.uuid(),
  userId: z.uuid(),
  workDate: isoDate,
  classification: workClassification,
  hours: z.number(),
  status: z.enum(["approved", "processed"]),
  processedBy: z.uuid().nullable(),
  processedAt: z.string().nullable(),
  payrollReference: z.string().nullable(),
  createdAt: z.string(),
});
export const WorkRequestResultSchema = z.object({ request: WorkRequestSchema });
export const WorkRequestDecisionResultSchema = z.object({
  request: WorkRequestSchema,
  payroll: PayrollRecordSchema.nullable(),
});
export const WorkRequestListSchema = z.object({ workRequests: z.array(WorkRequestSchema) });
export const PayrollRecordResultSchema = z.object({ record: PayrollRecordSchema });

/** TASK-060 — HR's record of how a leave ↔ work-request conflict is handled (append-only). */
export const WorkConflictExceptionSchema = z.object({
  id: z.uuid(),
  userId: z.uuid(),
  workDate: isoDate,
  disposition: z.enum(["keep_both", "follow_up"]),
  origin: z.enum(["new_conflict", "existing_conflict"]),
  reason: z.string(),
  leaveRequestId: z.uuid().nullable(),
  workRequestId: z.uuid().nullable(),
  createdBy: z.uuid(),
  createdAt: z.string(),
});
export const WorkConflictExceptionResultSchema = z.object({
  exception: WorkConflictExceptionSchema,
});
export const OpenConflictListSchema = z.object({
  conflicts: z.array(
    z.object({
      userId: z.uuid(),
      employeeName: z.string(),
      workDate: isoDate,
      workRequestId: z.uuid(),
      workStatus: z.enum(["pending", "approved", "rejected", "cancelled"]),
      leaveRequestId: z.uuid(),
      leaveType: z.string(),
      leaveStartDate: isoDate,
      leaveEndDate: isoDate,
      leaveStatus: z.enum(["pending", "approved"]),
    }),
  ),
});

/** TASK-038 — one holiday-calendar entry (GET/POST /api/holidays, remove). */
export const HolidaySchema = z.object({
  id: z.uuid(),
  date: isoDate,
  name: z.string(),
  kind: z.enum(["regular", "special_non_working", "company"]),
  createdBy: z.uuid().nullable().describe("HR Admin who added it; null = seeded sample"),
  createdAt: z.string().describe("ISO timestamp"),
  removedAt: z.string().nullable(),
  removedBy: z.uuid().nullable(),
});
export const HolidayResultSchema = z.object({ holiday: HolidaySchema });
/** TASK-061 (audit L2) — what a non-HR user gets: a live holiday, no HR metadata. */
export const PublicHolidayListSchema = z.object({
  holidays: z.array(
    z.object({
      id: z.uuid(),
      date: isoDate,
      name: z.string(),
      kind: z.enum(["regular", "special_non_working", "company"]),
    }),
  ),
});
export const HolidayListSchema = z.object({
  holidays: z.array(
    HolidaySchema.extend({
      createdByName: z.string().nullable(),
      removedByName: z.string().nullable(),
    }),
  ),
});

/** TASK-039 — one effective-dated policy version (POST /api/policies and withdraw). */
export const PolicyVersionSchema = z.object({
  id: z.uuid(),
  userId: z.uuid(),
  leaveTypeId: z.uuid(),
  accrualPerMonth: z.number().describe("Days accrued per month from effectiveFrom"),
  effectiveFrom: isoDate.describe("First month the rate applies, YYYY-MM-01"),
  createdBy: z.uuid().nullable().describe("HR Admin who scheduled it; null = baseline"),
  createdAt: z.string().describe("ISO timestamp"),
  withdrawnAt: z.string().nullable(),
  withdrawnBy: z.uuid().nullable(),
});
export const SchedulePolicyResultSchema = z.object({
  version: PolicyVersionSchema,
  warnings: z.array(
    z.object({
      code: z.literal("BELOW_RECOVERY_DEDUCTION"),
      message: z.string(),
      period: isoDate,
      amount: z.number(),
    }),
  ),
});
export const WithdrawPolicyResultSchema = z.object({ version: PolicyVersionSchema });

/** GET/POST /api/jobs/notifications (TASK-037). Mirrors NudgeResult. */
export const NudgeResultSchema = z.object({
  approvalReminders: z
    .number()
    .int()
    .describe("Reminders to current approvers of requests pending over 3 days"),
  resolutionReminders: z
    .number()
    .int()
    .describe("Reminders to employees with less than 24 hours to respond"),
  accrualAlerts: z.number().int().describe("Missed-accrual alerts to HR Admins"),
});

export const ResolutionExpiryResultSchema = z.object({
  expired: z.number().int().describe("Proposals converted and closed in this run"),
  convertedDays: z.number().describe("Total days converted to Unpaid in this run"),
  skipped: z.number().int().describe("Proposals left for the next run"),
});

/** TASK-040 — HR settings. */
const settingValues = z.object({
  resolution_response_days: z.number().nullable(),
  session_idle_timeout_minutes: z.number().nullable(),
  max_request_days: z.number().nullable(),
  cto_hours_per_day: z
    .number()
    .nullable()
    .describe("null until HR sets it (CTO approvals refused)"),
  two_step_available: z
    .number()
    .nullable()
    .describe(
      "TASK-063: 1 = Employees and Managers may add two-step verification themselves, 0 = they may not (default). HR Admins always use it.",
    ),
});
export const SettingsResultSchema = z.object({
  values: settingValues.describe("Effective values: stored, else the default"),
  isSet: z.record(z.string(), z.boolean()).describe("Whether HR has set each key"),
  changes: z.array(
    z.object({
      id: z.uuid(),
      key: z.string(),
      oldValue: z.unknown(),
      newValue: z.unknown(),
      changedBy: z.uuid().nullable(),
      changedByName: z.string().nullable().describe("null = the system"),
      changedAt: z.string(),
    }),
  ),
});
export const SettingUpdateResultSchema = z.object({ key: z.string(), value: z.number() });

/** TASK-043 — user administration. */
const adminUser = z.object({
  id: z.uuid(),
  name: z.string(),
  email: z.string(),
  role: z.enum(["employee", "manager", "hr_admin"]),
  managerId: z.uuid().nullable(),
  isActive: z.boolean(),
});
export const UserResultSchema = z.object({ user: adminUser });
export const UserListSchema = z.object({
  users: z.array(
    adminUser.extend({
      managerName: z.string().nullable(),
      activeReports: z.number().int(),
      linked: z.boolean().describe("false = invite pending"),
    }),
  ),
  events: z.array(
    z.object({
      id: z.uuid(),
      userId: z.uuid(),
      userName: z.string(),
      actorId: z.uuid().nullable(),
      actorName: z.string().nullable().describe("null = the system"),
      action: z.enum(["created", "role_changed", "manager_changed", "deactivated", "reactivated"]),
      oldValue: z.unknown(),
      newValue: z.unknown(),
      occurredAt: z.string(),
    }),
  ),
});

// ── TASK-045 — identity changes ────────────────────────────────────────────────
const identityChange = z.object({
  id: z.uuid(),
  userId: z.uuid(),
  kind: z.enum(["email", "name"]),
  newEmail: z.string().nullable(),
  newFirstName: z.string().nullable(),
  newLastName: z.string().nullable(),
  reason: z.string().nullable(),
  status: z.enum([
    "pending",
    "approved",
    "rejected",
    "cancelled",
    "confirmed",
    "applied",
    "expired",
  ]),
  decidedBy: z.uuid().nullable(),
  decidedAt: isoTimestamp.nullable(),
  decisionReason: z.string().nullable(),
  createdAt: isoTimestamp,
});
export const IdentityChangeListSchema = z.object({
  requests: z.array(
    identityChange.extend({
      employeeName: z.string(),
      currentEmail: z.string(),
      decidedByName: z.string().nullable(),
    }),
  ),
});
export const IdentityChangeResultSchema = z.object({ request: identityChange });
/** A decision: the request after approval, or null after a rejection. */
export const IdentityChangeDecisionSchema = z.object({ request: identityChange.nullable() });
export const OkSchema = z.object({ ok: z.literal(true) });
