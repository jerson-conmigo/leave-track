import { z } from "zod";
import {
  AccrualResultSchema,
  NudgeResultSchema,
  PolicyVersionSchema,
  HolidayListSchema,
  PublicHolidayListSchema,
  PayrollRecordResultSchema,
  OpenConflictListSchema,
  SettingsResultSchema,
  UserListSchema,
  UserResultSchema,
  SettingUpdateResultSchema,
  WorkConflictExceptionResultSchema,
  WorkRequestDecisionResultSchema,
  WorkRequestListSchema,
  WorkRequestResultSchema,
  HolidayResultSchema,
  SchedulePolicyResultSchema,
  WithdrawPolicyResultSchema,
  ResolutionExpiryResultSchema,
  BalanceSummarySchema,
  DecideLeaveRequestResultSchema,
  EmployeeAuditHistorySchema,
  ErrorEnvelopeSchema,
  HealthSchema,
  LeaveRequestViewSchema,
  LeaveTypeSchema,
  MyLeaveContextSchema,
  SubmitLeaveRequestResultSchema,
  TeamQueueSchema,
  TeamRequestViewSchema,
  AuditRequestRecordSchema,
  SessionTimingSchema,
  MarkReadResultSchema,
  CancelLeaveRequestResultSchema,
  ProposeResolutionResultSchema,
  ResolutionViewSchema,
  IdentityChangeListSchema,
  IdentityChangeResultSchema,
  IdentityChangeDecisionSchema,
  OkSchema,
} from "@/lib/api/schemas";
import {
  DecideIdentityChangeSchema,
  OverrideNameSchema,
  RequestIdentityChangeSchema,
} from "@/lib/identity-changes/validation";
import { MarkReadSchema } from "@/lib/notifications/read";
import {
  AuditParamsSchema,
  AuditQuerySchema,
  ListPagingQuerySchema,
  ListQuerySchema,
} from "@/lib/validation/api";
import { DecisionSchema, LeaveRequestSchema } from "@/lib/validation/leave-request";
import {
  DeclineResolutionSchema,
  FinalizeResolutionSchema,
  ProposeResolutionSchema,
  ReproposeResolutionSchema,
} from "@/lib/resolutions/validation";
import { SchedulePolicySchema } from "@/lib/policies/validation";
import { CreateUserSchema, DeactivateUserSchema, UpdateUserSchema } from "@/lib/users/validation";
import { AddHolidaySchema } from "@/lib/holidays/validation";
import {
  DecideWorkRequestSchema,
  ProcessPayrollSchema,
  RecordConflictExceptionSchema,
  SubmitWorkRequestSchema,
} from "@/lib/work-requests/validation";
import pkg from "../../package.json";

/**
 * The OpenAPI 3.1 document for LeaveTrack's HTTP API (TASK-057), generated from the zod schemas
 * the routes validate with (requests) and lib/api/schemas.ts (responses). It documents ONLY what
 * exists: the operations below are pinned to app/api/**\/route.ts by tests/api/openapi.test.ts,
 * and every status listed is one that route (or its service / withErrorHandler) really returns.
 *
 * Not documented on purpose: POST /api/test/reset (test-only), the docs routes themselves and
 * server actions (sign-in, sign-out, password reset, form submits — not HTTP APIs).
 * Nothing is read from the environment: names and descriptions only, never values.
 */

type JsonSchema = Record<string, unknown>;

const COMPONENTS = {
  ErrorEnvelope: ErrorEnvelopeSchema,
  Health: HealthSchema,
  LeaveType: LeaveTypeSchema,
  BalanceSummary: BalanceSummarySchema,
  LeaveRequestView: LeaveRequestViewSchema,
  TeamRequestView: TeamRequestViewSchema,
  MyLeaveContext: MyLeaveContextSchema,
  TeamQueue: TeamQueueSchema,
  SubmitLeaveRequestResult: SubmitLeaveRequestResultSchema,
  DecideLeaveRequestResult: DecideLeaveRequestResultSchema,
  AuditRequestRecord: AuditRequestRecordSchema,
  EmployeeAuditHistory: EmployeeAuditHistorySchema,
  AccrualResult: AccrualResultSchema,
  ResolutionExpiryResult: ResolutionExpiryResultSchema,
  NudgeResult: NudgeResultSchema,
  PolicyVersion: PolicyVersionSchema,
  HolidayResult: HolidayResultSchema,
  WorkRequestResult: WorkRequestResultSchema,
  WorkRequestDecisionResult: WorkRequestDecisionResultSchema,
  WorkRequestList: WorkRequestListSchema,
  PayrollRecordResult: PayrollRecordResultSchema,
  WorkConflictExceptionResult: WorkConflictExceptionResultSchema, // TASK-060
  OpenConflictList: OpenConflictListSchema, // TASK-060
  SettingsResult: SettingsResultSchema, // TASK-040
  UserList: UserListSchema, // TASK-043
  UserResult: UserResultSchema, // TASK-043
  IdentityChangeList: IdentityChangeListSchema, // TASK-045
  IdentityChangeResult: IdentityChangeResultSchema, // TASK-045
  IdentityChangeDecision: IdentityChangeDecisionSchema, // TASK-045
  Ok: OkSchema, // TASK-045
  SettingUpdateResult: SettingUpdateResultSchema, // TASK-040
  HolidayList: HolidayListSchema,
  PublicHolidayList: PublicHolidayListSchema, // TASK-061
  SchedulePolicyResult: SchedulePolicyResultSchema,
  WithdrawPolicyResult: WithdrawPolicyResultSchema,
  SessionTiming: SessionTimingSchema,
  MarkReadResult: MarkReadResultSchema,
  CancelLeaveRequestResult: CancelLeaveRequestResultSchema,
  ResolutionView: ResolutionViewSchema,
  ProposeResolutionResult: ProposeResolutionResultSchema,
} as const;

type ComponentName = keyof typeof COMPONENTS;
const ref = (name: ComponentName) => ({ $ref: `#/components/schemas/${name}` });

/** JSON Schema of a request-side zod schema (input shape: transforms/defaults not applied). */
function input(schema: z.ZodType): JsonSchema {
  return without(z.toJSONSchema(schema, { io: "input" }) as JsonSchema, "$schema");
}

/** A copy without the given keys (component schemas don't carry their own $schema / $id). */
function without(schema: JsonSchema, ...keys: string[]): JsonSchema {
  const copy = { ...schema };
  for (const key of keys) delete copy[key];
  return copy;
}

function components(): Record<string, JsonSchema> {
  const registry = z.registry<{ id: string }>();
  for (const [id, schema] of Object.entries(COMPONENTS)) registry.add(schema, { id });
  const { schemas } = z.toJSONSchema(registry, { uri: (id) => `#/components/schemas/${id}` }) as {
    schemas: Record<string, JsonSchema>;
  };
  return Object.fromEntries(
    Object.entries(schemas).map(([id, s]) => [id, without(s, "$schema", "$id")]),
  );
}

const STATUS_TEXT: Record<number, string> = {
  400: "VALIDATION_ERROR — the request is invalid (message says why).",
  401: "UNAUTHENTICATED — no valid session (or, for the accrual job, no valid Bearer token).",
  403: "FORBIDDEN — signed in, but this role or relationship may not do this.",
  404: "NOT_FOUND — the resource doesn't exist.",
  409: "CONFLICT — the request conflicts with the current state.",
  429: "RATE_LIMITED — too many attempts in a short time; wait a few minutes and retry.",
  500: "INTERNAL_ERROR — unexpected failure; details are logged, never returned.",
};

function success(status: number, description: string, data: JsonSchema) {
  return {
    [status]: {
      description,
      content: {
        "application/json": {
          schema: {
            type: "object",
            properties: { success: { type: "boolean", const: true }, data },
            required: ["success", "data"],
            additionalProperties: false,
          },
        },
      },
    },
  };
}

function errors(statuses: number[], notes: Partial<Record<number, string>> = {}) {
  return Object.fromEntries(
    statuses.map((status) => [
      status,
      {
        description: notes[status] ?? STATUS_TEXT[status],
        content: { "application/json": { schema: ref("ErrorEnvelope") } },
      },
    ]),
  );
}

/** Query/path parameters from a zod object schema (input shape). */
function parameters(schema: z.ZodType, location: "query" | "path"): JsonSchema[] {
  const json = input(schema) as { properties?: Record<string, JsonSchema>; required?: string[] };
  return Object.entries(json.properties ?? {}).map(([name, s]) => ({
    name,
    in: location,
    required: location === "path" || (json.required ?? []).includes(name),
    schema: s,
  }));
}

const COOKIE = [{ cookieAuth: [] }];

export function buildOpenApiDocument() {
  return {
    openapi: "3.1.0",
    info: {
      title: "LeaveTrack API",
      version: pkg.version,
      description:
        "Same-origin JSON API (no CORS). Successful responses are `{ success: true, data }`; " +
        "every error is `{ success: false, error: { code, message } }`. Authorization always " +
        "comes from the signed-in user's database row, never from request data.",
    },
    servers: [{ url: "/" }],
    tags: [
      { name: "Health" },
      { name: "Leave requests" },
      { name: "Audit" },
      { name: "Jobs" },
      { name: "Session" },
      { name: "Notifications" },
    ],
    paths: {
      "/api/health": {
        get: {
          tags: ["Health"],
          operationId: "getHealth",
          summary: "Liveness probe",
          description: "Touches no external service. No authentication.",
          security: [],
          responses: {
            ...success(200, "The app is up.", ref("Health")),
            ...errors([500]),
          },
        },
      },
      "/api/leave-requests": {
        get: {
          tags: ["Leave requests"],
          operationId: "listLeaveRequests",
          summary: "Your leave context, or your team's queue",
          description:
            "`scope=mine`: the signed-in user's balances and requests (any role). " +
            "`scope=team`: the approvals queue of a manager or HR Admin — the requests they may " +
            "decide, scoped in SQL (a manager's reports; for an HR Admin also the managers who " +
            "report to them and other HR Admins without a manager; never their own); " +
            "`status` (`pending` by default, or `all`) only applies to `scope=team`. " +
            "The subject is always the signed-in user — `userId`/`managerId` parameters are ignored. " +
            "Optional (TASK-050): `requestStatus` (mine), `person` (team), `type`, `from`/`to` " +
            "(leave dates, overlapping), and `limit` (1–100) / `cursor` for keyset pages, newest " +
            "first, with `nextCursor`. Filters without `limit` or `cursor` return every match, with no cap — send `limit` when " +
            "the result may be large. " +
            "`scope=team&status=all` ignores all of these. Pages are not a snapshot: new requests " +
            "never shift or duplicate older pages, but a request changed between two page " +
            "requests shows as it is when its page is read.",
          security: COOKIE,
          parameters: [
            ...parameters(ListQuerySchema, "query"),
            ...parameters(ListPagingQuerySchema, "query"),
          ],
          responses: {
            ...success(200, "For `scope=mine` a MyLeaveContext; for `scope=team` a TeamQueue.", {
              oneOf: [ref("MyLeaveContext"), ref("TeamQueue")],
            }),
            ...errors([400, 401, 403, 500], {
              403: "FORBIDDEN — `scope=team` is for managers and HR Admins only.",
            }),
          },
        },
        post: {
          tags: ["Leave requests"],
          operationId: "submitLeaveRequest",
          summary: "Submit a leave request",
          description:
            "Any signed-in role. The requester is always the signed-in user (a `userId` in the " +
            "body is ignored). `endDate` must be on or after `startDate`. A request beyond the " +
            "available balance is accepted with an `EXCEEDS_BALANCE` warning; leave types that " +
            "don't track a balance are never balance-checked." +
            " Refused with 409 (nothing created) when nobody may approve the requester's leave (BR-10)." +
            " Refused with 400 (TASK-027, BR-13) when it overlaps one of your pending or approved " +
            "requests, is longer than 90 days, or starts in the past (only Sick may start up to 30 " +
            "days back — each leave type's `maxBackdateDays`; today is the UTC date)." +
            " Limited to 10 submissions per person per 10 minutes (429 RATE_LIMITED).",
          security: COOKIE,
          requestBody: {
            required: true,
            content: { "application/json": { schema: input(LeaveRequestSchema) } },
          },
          responses: {
            ...success(201, "Created.", ref("SubmitLeaveRequestResult")),
            ...errors([400, 401, 409, 429, 500], {
              400: "VALIDATION_ERROR — invalid input, an overlap with your own pending/approved request, more than 90 days, or a start date before the allowed window.",
              409: "CONFLICT — there's no eligible approver for this requester; nothing was created.",
            }),
          },
        },
      },
      "/api/leave-requests/{id}/decision": {
        post: {
          tags: ["Leave requests"],
          operationId: "decideLeaveRequest",
          summary: "Approve or reject a pending request",
          description:
            "Managers and HR Admins, and only for requests waiting for them (a manager's reports; " +
            "an HR Admin's managers and other HR Admins without a manager) — never their own. " +
            "A rejection needs " +
            "a reason (3–500 characters); an approval may include one. Approving beyond the " +
            "balance succeeds with a `NEGATIVE_BALANCE` warning — except for a non-accruing type " +
            "(CTO), which can never go below zero: that approval is refused (409) and the request " +
            "stays pending. Every decision writes an audit record in the same transaction. " +
            "Limited to 60 decisions per person per 10 minutes (429 RATE_LIMITED).",
          security: COOKIE,
          parameters: [
            {
              name: "id",
              in: "path",
              required: true,
              description: "Leave request id",
              schema: { type: "string", format: "uuid" },
            },
          ],
          requestBody: {
            required: true,
            content: { "application/json": { schema: input(DecisionSchema) } },
          },
          responses: {
            ...success(200, "Decided.", ref("DecideLeaveRequestResult")),
            ...errors([400, 401, 403, 404, 409, 429, 500], {
              403: "FORBIDDEN — not a manager or HR Admin, your own request, or not waiting for you.",
              409:
                "CONFLICT — the request has already been decided, or approving it would take a " +
                "non-accruing (CTO) balance below zero (the request stays pending).",
            }),
          },
        },
      },
      "/api/leave-requests/{id}/cancel": {
        post: {
          tags: ["Leave requests"],
          operationId: "cancelLeaveRequest",
          summary: "Withdraw a pending request or cancel approved leave",
          description:
            "Only the requester. A PENDING request is withdrawn; APPROVED leave can be cancelled " +
            "until its first day (UTC) and its days go back to that leave type's balance (exactly " +
            "what the approval took). Everything — status, balance, history, audit row and the " +
            "approvers' notifications — happens in one transaction. A cancelled request is final.",
          security: COOKIE,
          parameters: [
            {
              name: "id",
              in: "path",
              required: true,
              description: "Leave request id",
              schema: { type: "string", format: "uuid" },
            },
          ],
          responses: {
            ...success(200, "Cancelled.", ref("CancelLeaveRequestResult")),
            ...errors([400, 401, 403, 404, 409, 500], {
              403: "FORBIDDEN — only the requester can cancel a request.",
              409: "CONFLICT — the leave has started, the request was rejected, or it's already cancelled.",
            }),
          },
        },
      },
      "/api/resolutions": {
        post: {
          tags: ["Resolutions"],
          operationId: "proposeResolution",
          summary: "Propose how a negative balance is resolved",
          description:
            "HR Admins only, never for their own balance. Unpaid + recovery days must equal the " +
            "employee's CURRENT deficit (re-read in the transaction) on a leave type that tracks " +
            "a balance; recovery starts next month at the earliest and the monthly deduction " +
            "(recovery ÷ months) may not exceed the accrual rate. The resolution, its history " +
            "event and the employee's notification are written in one transaction; the response " +
            "deadline is fixed at proposal from the HR setting (default 3 days).",
          security: COOKIE,
          requestBody: {
            required: true,
            content: { "application/json": { schema: input(ProposeResolutionSchema) } },
          },
          responses: {
            ...success(201, "Proposed.", ref("ProposeResolutionResult")),
            ...errors([400, 401, 403, 404, 409, 500], {
              403: "FORBIDDEN — not an HR Admin, or your own balance.",
              409: "CONFLICT — an open resolution already exists, or the balance is no longer below zero.",
            }),
          },
        },
      },
      "/api/holidays": {
        get: {
          tags: ["Holidays"],
          operationId: "listHolidays",
          summary: "The holiday calendar",
          description:
            "Every signed-in user. Leave is counted in business days (TASK-038): Monday to " +
            "Friday, minus the live holidays listed here (one region). HR Admins get every " +
            "holiday, removed ones included (marked with `removedAt`), with who added or " +
            "removed it (`HolidayList`); everyone else gets the live holidays as " +
            "`{ id, date, name, kind }` only (`PublicHolidayList`, TASK-061).",
          security: COOKIE,
          responses: {
            ...success(200, "The calendar, by date — the shape depends on the role.", {
              oneOf: [ref("HolidayList"), ref("PublicHolidayList")],
            }),
            ...errors([401, 500]),
          },
        },
        post: {
          tags: ["Holidays"],
          operationId: "addHoliday",
          summary: "Add a national or company holiday",
          description:
            "HR Admins only. National holidays come from the year's official proclamation " +
            "(`regular` or `special_non_working`); `company` for the company's own. One holiday " +
            "per date. Affects requests submitted from now on only — every existing request " +
            "keeps the day count stored at its submission.",
          security: COOKIE,
          requestBody: {
            required: true,
            content: { "application/json": { schema: input(AddHolidaySchema) } },
          },
          responses: {
            ...success(201, "Added.", ref("HolidayResult")),
            ...errors([400, 401, 403, 409, 500], {
              403: "FORBIDDEN — not an HR Admin.",
              409: "CONFLICT — there's already a holiday on that date.",
            }),
          },
        },
      },
      "/api/holidays/{id}/remove": {
        post: {
          tags: ["Holidays"],
          operationId: "removeHoliday",
          summary: "Remove a holiday before its date",
          description:
            "HR Admins only, and only before the holiday's date. It stays listed as removed; " +
            "requests already submitted keep their stored day counts.",
          security: COOKIE,
          parameters: [
            {
              name: "id",
              in: "path",
              required: true,
              description: "Holiday id",
              schema: { type: "string", format: "uuid" },
            },
          ],
          responses: {
            ...success(200, "Removed.", ref("HolidayResult")),
            ...errors([401, 403, 404, 409, 500], {
              403: "FORBIDDEN — not an HR Admin.",
              409: "CONFLICT — it has already started or passed, or was already removed.",
            }),
          },
        },
      },
      "/api/work-requests": {
        get: {
          tags: ["Work requests"],
          operationId: "listMyWorkRequests",
          summary: "Your weekend & holiday work requests",
          description: "The signed-in employee's own requests, newest first.",
          security: COOKIE,
          responses: {
            ...success(200, "Your work requests.", ref("WorkRequestList")),
            ...errors([401, 500]),
          },
        },
        post: {
          tags: ["Work requests"],
          operationId: "submitWorkRequest",
          summary: "Ask for CTO or cash for weekend / rest day / holiday work",
          description:
            "The day type (rest day, regular / special non-working / company holiday, or a rest " +
            "day that is also a holiday) is derived by the server from the weekday and the " +
            "holiday calendar — never sent. An ordinary working day, a future date or one more " +
            "than 60 days ago is refused. One pending or approved request per date. No pay is " +
            "calculated: HR/payroll decide the treatment.",
          security: COOKIE,
          requestBody: {
            required: true,
            content: { "application/json": { schema: input(SubmitWorkRequestSchema) } },
          },
          responses: {
            ...success(201, "Submitted.", ref("WorkRequestResult")),
            ...errors([400, 401, 409, 500], {
              409: "CONFLICT — a live request for that date, or no approver assigned.",
            }),
          },
        },
      },
      "/api/work-requests/{id}/decision": {
        post: {
          tags: ["Work requests"],
          operationId: "decideWorkRequest",
          summary: "Approve or reject a work request",
          description:
            "Whoever may decide the employee's requests (the same rule as leave approvals), " +
            "never the employee. CTO approval credits the CTO balance once (hours ÷ the HR " +
            "setting `cto_hours_per_day`); cash approval creates one payroll record.",
          security: COOKIE,
          parameters: [
            {
              name: "id",
              in: "path",
              required: true,
              description: "Work request id",
              schema: { type: "string", format: "uuid" },
            },
          ],
          requestBody: {
            required: true,
            content: { "application/json": { schema: input(DecideWorkRequestSchema) } },
          },
          responses: {
            ...success(200, "Decided.", ref("WorkRequestDecisionResult")),
            ...errors([400, 401, 403, 404, 409, 500], {
              403: "FORBIDDEN — your own request.",
              409: "CONFLICT — already decided, or the CTO setting is missing.",
            }),
          },
        },
      },
      "/api/work-requests/{id}/cancel": {
        post: {
          tags: ["Work requests"],
          operationId: "cancelWorkRequest",
          summary: "Withdraw your pending work request",
          description: "Only the employee, only while pending. Nothing is credited or recorded.",
          security: COOKIE,
          parameters: [
            {
              name: "id",
              in: "path",
              required: true,
              description: "Work request id",
              schema: { type: "string", format: "uuid" },
            },
          ],
          responses: {
            ...success(200, "Withdrawn.", ref("WorkRequestResult")),
            ...errors([401, 403, 404, 409, 500], { 409: "CONFLICT — no longer pending." }),
          },
        },
      },
      "/api/payroll-records/{id}/processed": {
        post: {
          tags: ["Work requests"],
          operationId: "processPayrollRecord",
          summary: "Mark a cash compensation record processed",
          description:
            "HR Admins only, never their own record, once. Optional payroll reference. Nothing " +
            "is calculated or paid by LeaveTrack.",
          security: COOKIE,
          parameters: [
            {
              name: "id",
              in: "path",
              required: true,
              description: "Payroll record id",
              schema: { type: "string", format: "uuid" },
            },
          ],
          requestBody: {
            required: false,
            content: { "application/json": { schema: input(ProcessPayrollSchema) } },
          },
          responses: {
            ...success(200, "Processed.", ref("PayrollRecordResult")),
            ...errors([400, 401, 403, 404, 409, 500], {
              403: "FORBIDDEN — not an HR Admin, or your own record.",
              409: "CONFLICT — already processed.",
            }),
          },
        },
      },
      "/api/settings": {
        get: {
          tags: ["Settings"],
          operationId: "getSettings",
          summary: "Operational settings and their history",
          description:
            "HR Admins only (TASK-040). Each setting's effective value (stored, else today's " +
            "default), whether HR has set it, and the most recent changes (who, from, to, when).",
          security: COOKIE,
          responses: {
            ...success(200, "The settings.", ref("SettingsResult")),
            ...errors([401, 403, 500], { 403: "FORBIDDEN — not an HR Admin." }),
          },
        },
      },
      "/api/settings/{key}": {
        put: {
          tags: ["Settings"],
          operationId: "updateSetting",
          summary: "Change one setting",
          description:
            "HR Admins only (TASK-040). `resolution_response_days` 1–14, " +
            "`session_idle_timeout_minutes` 5–480, `max_request_days` 1–365, " +
            "`cto_hours_per_day` 1–24, `two_step_available` 0 (off) or 1 (on). " +
            "Out-of-range values are refused; every change is recorded. " +
            "It applies to new proposals, sign-ins and requests only.",
          security: COOKIE,
          parameters: [
            {
              name: "key",
              in: "path",
              required: true,
              description: "Setting key",
              schema: {
                type: "string",
                enum: [
                  "resolution_response_days",
                  "session_idle_timeout_minutes",
                  "max_request_days",
                  "cto_hours_per_day",
                  "two_step_available",
                ],
              },
            },
          ],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["value"],
                  properties: { value: { type: "number" } },
                },
              },
            },
          },
          responses: {
            ...success(200, "Saved.", ref("SettingUpdateResult")),
            ...errors([400, 401, 403, 404, 500], {
              400: "VALIDATION_ERROR — out of range or not a number.",
              403: "FORBIDDEN — not an HR Admin.",
              404: "NOT_FOUND — no such setting.",
            }),
          },
        },
      },
      "/api/users": {
        get: {
          tags: ["Users"],
          operationId: "listUsers",
          summary: "Every user and the recent change history",
          description:
            "HR Admins only (TASK-043). Role, manager, active status, whether they can sign in " +
            "yet (`linked`), how many active people they manage, and the latest changes.",
          security: COOKIE,
          responses: {
            ...success(200, "The users.", ref("UserList")),
            ...errors([401, 403, 500], { 403: "FORBIDDEN — not an HR Admin." }),
          },
        },
        post: {
          tags: ["Users"],
          operationId: "createUser",
          summary: "Add a person",
          description:
            "HR Admins only (TASK-043). Creates the user; they can sign in once invited " +
            "(`npm run user:invite -- <email>` — identities are linked only by invite, ADR-E004). " +
            "The manager must be an active manager or HR Admin.",
          security: COOKIE,
          requestBody: {
            required: true,
            content: { "application/json": { schema: input(CreateUserSchema) } },
          },
          responses: {
            ...success(201, "Created.", ref("UserResult")),
            ...errors([400, 401, 403, 409, 500], {
              403: "FORBIDDEN — not an HR Admin.",
              409: "CONFLICT — a user with this email already exists.",
            }),
          },
        },
      },
      "/api/users/{id}": {
        patch: {
          tags: ["Users"],
          operationId: "updateUser",
          summary: "Change a role or manager",
          description:
            "HR Admins only (TASK-043), never your own role. Effective on the person's next " +
            "request (a role change signs them out once). The last active HR Admin can't be " +
            "demoted; manager loops and inactive managers are refused.",
          security: COOKIE,
          parameters: [
            {
              name: "id",
              in: "path",
              required: true,
              description: "User id",
              schema: { type: "string", format: "uuid" },
            },
          ],
          requestBody: {
            required: true,
            content: { "application/json": { schema: input(UpdateUserSchema) } },
          },
          responses: {
            ...success(200, "Saved.", ref("UserResult")),
            ...errors([400, 401, 403, 404, 409, 500], {
              403: "FORBIDDEN — not an HR Admin, or your own role.",
              409: "CONFLICT — the last active HR Admin, or they still manage people.",
            }),
          },
        },
      },
      "/api/users/{id}/deactivate": {
        post: {
          tags: ["Users"],
          operationId: "deactivateUser",
          summary: "Deactivate a person (no delete)",
          description:
            "HR Admins only (TASK-043), never yourself or the last active HR Admin. " +
            "`reassignTo` is required when they manage active people: their reports — and the " +
            "reports' pending approvals — move there. They can't sign in or approve anything.",
          security: COOKIE,
          parameters: [
            {
              name: "id",
              in: "path",
              required: true,
              description: "User id",
              schema: { type: "string", format: "uuid" },
            },
          ],
          requestBody: {
            required: false,
            content: { "application/json": { schema: input(DeactivateUserSchema) } },
          },
          responses: {
            ...success(200, "Deactivated.", ref("UserResult")),
            ...errors([400, 401, 403, 404, 409, 500], {
              403: "FORBIDDEN — not an HR Admin, or yourself.",
              409: "CONFLICT — the last active HR Admin, or already deactivated.",
            }),
          },
        },
      },
      "/api/users/{id}/reactivate": {
        post: {
          tags: ["Users"],
          operationId: "reactivateUser",
          summary: "Reactivate a person",
          description: "HR Admins only (TASK-043). Audited like every user change.",
          security: COOKIE,
          parameters: [
            {
              name: "id",
              in: "path",
              required: true,
              description: "User id",
              schema: { type: "string", format: "uuid" },
            },
          ],
          responses: {
            ...success(200, "Reactivated.", ref("UserResult")),
            ...errors([401, 403, 404, 409, 500], {
              403: "FORBIDDEN — not an HR Admin.",
              409: "CONFLICT — already active.",
            }),
          },
        },
      },
      // ── TASK-064 — HR resets a lost authenticator ──
      "/api/users/{id}/mfa-reset": {
        post: {
          tags: ["Users"],
          operationId: "resetUserMfa",
          summary: "Reset someone's lost two-step verification",
          description:
            "HR Admins only (TASK-064), never yourself (another HR Admin does that). Removes every " +
            "authenticator app of the person, signs them out everywhere, records `mfa_reset` with " +
            "the HR Admin as actor and notifies them. Needs the provider's admin key on the server.",
          security: COOKIE,
          parameters: [
            {
              name: "id",
              in: "path",
              required: true,
              description: "User id",
              schema: { type: "string", format: "uuid" },
            },
          ],
          responses: {
            ...success(200, "Reset.", {
              type: "object",
              properties: { removed: { type: "integer", description: "Apps removed." } },
              required: ["removed"],
            }),
            ...errors([400, 401, 403, 404, 409, 500], {
              403: "FORBIDDEN — not an HR Admin, or yourself.",
              409: "CONFLICT — no sign-in yet, or the reset isn't set up on this server.",
            }),
          },
        },
      },
      // ── TASK-045 — identity changes and profile photos ──
      "/api/users/{id}/name": {
        patch: {
          tags: ["Users"],
          operationId: "overrideUserName",
          summary: "Change someone else's name (HR override)",
          description:
            "HR Admins only (TASK-045, AC4), never your own name (request it on your profile " +
            "instead). A reason is required; the change is audited with it and the person is " +
            "notified.",
          security: COOKIE,
          parameters: [
            {
              name: "id",
              in: "path",
              required: true,
              description: "User id",
              schema: { type: "string", format: "uuid" },
            },
          ],
          requestBody: {
            required: true,
            content: { "application/json": { schema: input(OverrideNameSchema) } },
          },
          responses: {
            ...success(200, "Changed.", ref("Ok")),
            ...errors([400, 401, 403, 404, 500], {
              403: "FORBIDDEN — not an HR Admin, or your own name.",
            }),
          },
        },
      },
      "/api/users/{id}/photo": {
        get: {
          tags: ["Users"],
          operationId: "getUserPhoto",
          summary: "A person's profile photo",
          description:
            "Signed-in people only (TASK-045). The image itself (PNG, JPEG or WebP — the type " +
            "detected from the content at upload), with nosniff and a private cache.",
          security: COOKIE,
          parameters: [
            {
              name: "id",
              in: "path",
              required: true,
              description: "User id",
              schema: { type: "string", format: "uuid" },
            },
          ],
          responses: {
            200: {
              description: "The image.",
              content: {
                "image/png": { schema: { type: "string", format: "binary" } },
                "image/jpeg": { schema: { type: "string", format: "binary" } },
                "image/webp": { schema: { type: "string", format: "binary" } },
              },
            },
            304: { description: "Not modified (If-None-Match matched the ETag)." },
            ...errors([401, 404, 500], { 404: "NOT_FOUND — no photo." }),
          },
        },
        put: {
          tags: ["Users"],
          operationId: "uploadUserPhoto",
          summary: "Upload or replace a profile photo",
          description:
            "Your own, or anyone's if you're an HR Admin (TASK-045, AC5). No approval. " +
            "PNG, JPEG or WebP (checked by content, not name or MIME type), up to 512 KB. " +
            "Audited; HR's changes to someone else's photo notify them.",
          security: COOKIE,
          parameters: [
            {
              name: "id",
              in: "path",
              required: true,
              description: "User id",
              schema: { type: "string", format: "uuid" },
            },
          ],
          requestBody: {
            required: true,
            content: {
              "multipart/form-data": {
                schema: {
                  type: "object",
                  properties: { file: { type: "string", format: "binary" } },
                  required: ["file"],
                },
              },
            },
          },
          responses: {
            ...success(200, "Saved.", ref("Ok")),
            ...errors([400, 401, 403, 404, 500], {
              403: "FORBIDDEN — someone else's photo, and you're not an HR Admin.",
            }),
          },
        },
        delete: {
          tags: ["Users"],
          operationId: "removeUserPhoto",
          summary: "Remove a profile photo",
          description: "Your own, or anyone's if you're an HR Admin (TASK-045). Audited.",
          security: COOKIE,
          parameters: [
            {
              name: "id",
              in: "path",
              required: true,
              description: "User id",
              schema: { type: "string", format: "uuid" },
            },
          ],
          responses: {
            ...success(200, "Removed.", ref("Ok")),
            ...errors([401, 403, 404, 500], { 404: "NOT_FOUND — there's no photo." }),
          },
        },
      },
      "/api/profile/identity-changes": {
        get: {
          tags: ["Profile"],
          operationId: "listMyIdentityChanges",
          summary: "Your name and email change requests",
          description:
            "Newest first (TASK-045). Approved email changes not confirmed within 7 days show as " +
            "expired.",
          security: COOKIE,
          responses: {
            ...success(200, "Your requests.", ref("IdentityChangeList")),
            ...errors([401, 500]),
          },
        },
        post: {
          tags: ["Profile"],
          operationId: "requestIdentityChange",
          summary: "Ask to change your name or sign-in email",
          description:
            "HR decides (TASK-045). A name change needs a reason. An email change is refused in " +
            "demo sign-in; after approval you send the confirmation link and confirm from the new " +
            "address. One open request per kind.",
          security: COOKIE,
          requestBody: {
            required: true,
            content: { "application/json": { schema: input(RequestIdentityChangeSchema) } },
          },
          responses: {
            ...success(201, "Requested.", ref("IdentityChangeResult")),
            ...errors([400, 401, 409, 500], {
              409: "CONFLICT — already an open request of this kind, or the address is in use.",
            }),
          },
        },
      },
      "/api/profile/identity-changes/{id}/cancel": {
        post: {
          tags: ["Profile"],
          operationId: "cancelIdentityChange",
          summary: "Withdraw your own open request",
          description: "Pending, or approved but not yet confirmed (TASK-045).",
          security: COOKIE,
          parameters: [
            {
              name: "id",
              in: "path",
              required: true,
              description: "Request id",
              schema: { type: "string", format: "uuid" },
            },
          ],
          responses: {
            ...success(200, "Cancelled.", ref("Ok")),
            ...errors([401, 404, 409, 500], { 409: "CONFLICT — already decided or closed." }),
          },
        },
      },
      "/api/profile/identity-changes/{id}/send-confirmation": {
        post: {
          tags: ["Profile"],
          operationId: "sendEmailChangeConfirmation",
          summary: "Send the email-change confirmation link",
          description:
            "After HR approved your email change (TASK-045, AC1): the sign-in provider emails a " +
            "link to your NEW address; your sign-in email changes once it is confirmed, and the " +
            "old address is told. Uses your own session (no service-role key).",
          security: COOKIE,
          parameters: [
            {
              name: "id",
              in: "path",
              required: true,
              description: "Request id",
              schema: { type: "string", format: "uuid" },
            },
          ],
          responses: {
            ...success(200, "Sent.", ref("Ok")),
            ...errors([400, 401, 404, 409, 500], {
              400: "VALIDATION_ERROR — not available with demo sign-in.",
              409: "CONFLICT — not approved yet, expired after 7 days, or the provider refused.",
            }),
          },
        },
      },
      "/api/identity-changes": {
        get: {
          tags: ["Users"],
          operationId: "listIdentityChangeQueue",
          summary: "HR's queue of name and email change requests",
          description:
            "HR Admins only (TASK-045, AC2): pending requests, and approved email changes " +
            "waiting for the person to confirm.",
          security: COOKIE,
          responses: {
            ...success(200, "The queue, oldest first.", ref("IdentityChangeList")),
            ...errors([401, 403, 500], { 403: "FORBIDDEN — not an HR Admin." }),
          },
        },
      },
      "/api/identity-changes/{id}": {
        post: {
          tags: ["Users"],
          operationId: "decideIdentityChange",
          summary: "Approve or reject a name or email change",
          description:
            "HR Admins only, never your own request (TASK-045). Approving a name change applies " +
            "it; approving an email change lets the person confirm it. A rejection needs a " +
            "reason, changes nothing and notifies the person (AC3).",
          security: COOKIE,
          parameters: [
            {
              name: "id",
              in: "path",
              required: true,
              description: "Request id",
              schema: { type: "string", format: "uuid" },
            },
          ],
          requestBody: {
            required: true,
            content: { "application/json": { schema: input(DecideIdentityChangeSchema) } },
          },
          responses: {
            ...success(
              200,
              "Decided (request is null after a rejection).",
              ref("IdentityChangeDecision"),
            ),
            ...errors([400, 401, 403, 404, 409, 500], {
              403: "FORBIDDEN — not an HR Admin, or your own request.",
              409: "CONFLICT — already decided, or the new address is now in use.",
            }),
          },
        },
      },
      "/api/work-requests/conflicts": {
        get: {
          tags: ["Work requests"],
          operationId: "listLeaveWorkConflicts",
          summary: "Existing leave / work-request conflicts awaiting HR",
          description:
            "HR Admins only (TASK-060). A live work request on a date that a live leave request " +
            "of the same employee CHARGED (business days as of its submission; every date for " +
            "calendar-rule leave), with no exception or disposition recorded yet.",
          security: COOKIE,
          responses: {
            ...success(200, "The open conflicts.", ref("OpenConflictList")),
            ...errors([401, 403, 500], { 403: "FORBIDDEN — not an HR Admin." }),
          },
        },
      },
      "/api/work-requests/conflict-exceptions": {
        post: {
          tags: ["Work requests"],
          operationId: "recordConflictException",
          summary: "Record how a leave / work-request conflict is handled",
          description:
            "HR Admins only, never for their own date (TASK-060). With both `leaveRequestId` and " +
            "`workRequestId` it is a disposition of an existing conflict (`keep_both` or " +
            "`follow_up`); otherwise an exception for a new conflict (`keep_both` only — the " +
            "employee may then submit). A reason is required; the record is append-only, no " +
            "request is changed, and the employee and their manager are notified.",
          security: COOKIE,
          requestBody: {
            required: true,
            content: { "application/json": { schema: input(RecordConflictExceptionSchema) } },
          },
          responses: {
            ...success(201, "Recorded.", ref("WorkConflictExceptionResult")),
            ...errors([400, 401, 403, 409, 500], {
              403: "FORBIDDEN — not an HR Admin, or your own date.",
              409: "CONFLICT — already recorded for that employee, date and disposition.",
            }),
          },
        },
      },
      "/api/policies": {
        post: {
          tags: ["Policies"],
          operationId: "schedulePolicy",
          summary: "Schedule an accrual rate (first policy or a change)",
          description:
            "HR Admins only, never for their own policy, for an existing employee and a leave " +
            "type that tracks a balance. The rate applies from `effectiveFrom` (the first day of " +
            "a month, from the current month to 24 months ahead) until the next scheduled " +
            "version. The current month is refused once it has been accrued — the database " +
            "rejects any month already accrued, so an accrued month's rate never changes. " +
            "History is append-only and records who scheduled each version and when. A rate " +
            "below an agreed upcoming recovery deduction is accepted with a warning; the agreed " +
            "deduction still applies.",
          security: COOKIE,
          requestBody: {
            required: true,
            content: { "application/json": { schema: input(SchedulePolicySchema) } },
          },
          responses: {
            ...success(201, "Scheduled.", ref("SchedulePolicyResult")),
            ...errors([400, 401, 403, 404, 409, 500], {
              403: "FORBIDDEN — not an HR Admin, or your own policy.",
              409: "CONFLICT — the month has already been accrued, or a rate is already scheduled for it.",
            }),
          },
        },
      },
      "/api/policies/versions/{id}/withdraw": {
        post: {
          tags: ["Policies"],
          operationId: "withdrawPolicyVersion",
          summary: "Withdraw a scheduled rate before it is accrued",
          description:
            "HR Admins only, never for their own policy. Allowed only while the version's month " +
            "has not been accrued; the version stays in the history, marked withdrawn by you.",
          security: COOKIE,
          parameters: [
            {
              name: "id",
              in: "path",
              required: true,
              description: "Policy version id",
              schema: { type: "string", format: "uuid" },
            },
          ],
          responses: {
            ...success(200, "Withdrawn.", ref("WithdrawPolicyResult")),
            ...errors([400, 401, 403, 404, 409, 500], {
              403: "FORBIDDEN — not an HR Admin, or your own policy.",
              409: "CONFLICT — the month has already been accrued, or it was already withdrawn.",
            }),
          },
        },
      },
      "/api/resolutions/{id}/accept": {
        post: {
          tags: ["Resolutions"],
          operationId: "acceptResolution",
          summary: "Accept a proposed resolution",
          description:
            "The employee, on their own proposal, before its deadline (`respond_by`, checked in SQL). The amounts are clamped to the CURRENT deficit (recovery reduced first) and applied in one transaction: the balance is credited (one ledger row each for conversion and recovery), the monthly recovery schedule is written, and HR is notified. Concurrent accepts apply once.",
          security: COOKIE,
          parameters: [
            {
              name: "id",
              in: "path",
              required: true,
              description: "Resolution id",
              schema: { type: "string", format: "uuid" },
            },
          ],
          responses: {
            ...success(
              200,
              "Accepted (or closed with nothing applied when the deficit is already gone).",
              ref("ProposeResolutionResult"),
            ),
            ...errors([400, 401, 403, 404, 409, 500], {
              404: "NOT_FOUND — no such resolution, or it isn't yours.",
              409: "CONFLICT — the deadline has passed, or it has already been answered.",
            }),
          },
        },
      },
      "/api/resolutions/{id}/decline": {
        post: {
          tags: ["Resolutions"],
          operationId: "declineResolution",
          summary: "Decline a proposed resolution",
          description:
            "The employee, on their own proposal, before its deadline. A reason of 3–500 characters is required; the resolution returns to HR for review.",
          security: COOKIE,
          parameters: [
            {
              name: "id",
              in: "path",
              required: true,
              description: "Resolution id",
              schema: { type: "string", format: "uuid" },
            },
          ],
          requestBody: {
            required: true,
            content: { "application/json": { schema: input(DeclineResolutionSchema) } },
          },
          responses: {
            ...success(200, "Declined.", ref("ProposeResolutionResult")),
            ...errors([400, 401, 403, 404, 409, 500], {
              404: "NOT_FOUND — no such resolution, or it isn't yours.",
              409: "CONFLICT — the deadline has passed, or it has already been answered.",
            }),
          },
        },
      },
      "/api/resolutions/{id}/repropose": {
        post: {
          tags: ["Resolutions"],
          operationId: "reproposeResolution",
          summary: "Re-propose after a first decline",
          description:
            "HR Admins only, never for their own balance, and only ONCE: the declined first proposal is superseded by proposal 2 (same rules as proposing, checked against the current deficit). The employee is notified and gets a new deadline.",
          security: COOKIE,
          parameters: [
            {
              name: "id",
              in: "path",
              required: true,
              description: "Resolution id",
              schema: { type: "string", format: "uuid" },
            },
          ],
          requestBody: {
            required: true,
            content: { "application/json": { schema: input(ReproposeResolutionSchema) } },
          },
          responses: {
            ...success(201, "Re-proposed (the new proposal).", ref("ProposeResolutionResult")),
            ...errors([400, 401, 403, 404, 409, 500], {
              403: "FORBIDDEN — not an HR Admin, or your own balance.",
              409: "CONFLICT — not declined, or this was already the second proposal (only a final decision remains).",
            }),
          },
        },
      },
      "/api/resolutions/{id}/finalize": {
        post: {
          tags: ["Resolutions"],
          operationId: "finalizeResolution",
          summary: "Record a final decision after a second decline",
          description:
            "HR Admins only, never for their own balance, and only after the SECOND proposal was declined. HR splits the proposal's deficit into unpaid and recovery days (same rules) and gives a 3–500 character reason; the amounts are clamped to the current deficit and applied immediately. Binding; the employee is notified.",
          security: COOKIE,
          parameters: [
            {
              name: "id",
              in: "path",
              required: true,
              description: "Resolution id",
              schema: { type: "string", format: "uuid" },
            },
          ],
          requestBody: {
            required: true,
            content: { "application/json": { schema: input(FinalizeResolutionSchema) } },
          },
          responses: {
            ...success(200, "Finalized.", ref("ProposeResolutionResult")),
            ...errors([400, 401, 403, 404, 409, 500], {
              403: "FORBIDDEN — not an HR Admin, or your own balance.",
              409: "CONFLICT — not declined, or re-propose first (only the first proposal was declined).",
            }),
          },
        },
      },
      "/api/audit/{userId}": {
        get: {
          tags: ["Audit"],
          operationId: "getEmployeeAuditHistory",
          summary: "An employee's full decision history",
          description:
            "HR Admins only (checked before any database access). Every non-deleted request with " +
            "its status, decision-maker, decision time, reason and audit events. Optional `from`/" +
            "`to` filter on the request's creation date (UTC, inclusive); `from` must be on or " +
            "before `to`.",
          security: COOKIE,
          parameters: [
            ...parameters(AuditParamsSchema, "path"),
            ...parameters(AuditQuerySchema, "query"),
          ],
          responses: {
            ...success(200, "The employee and their requests.", ref("EmployeeAuditHistory")),
            ...errors([400, 401, 403, 404, 500], {
              403: "FORBIDDEN — HR Admins only.",
              404: "NOT_FOUND — no such employee.",
            }),
          },
        },
      },
      "/api/notifications/read": {
        post: {
          tags: ["Notifications"],
          operationId: "markNotificationsRead",
          summary: "Mark your notifications as read",
          description:
            "Marks the signed-in user's OWN unread notifications as read: the listed `ids`, or " +
            "all of them when `ids` is omitted. Ids belonging to someone else are not touched.",
          security: COOKIE,
          requestBody: {
            required: false,
            content: { "application/json": { schema: input(MarkReadSchema) } },
          },
          responses: {
            ...success(200, "Marked.", ref("MarkReadResult")),
            ...errors([400, 401, 500]),
          },
        },
      },
      "/api/session/heartbeat": {
        post: {
          tags: ["Session"],
          operationId: "sessionHeartbeat",
          summary: "Record activity and read the session's timing",
          description:
            "Sent by the app after real user activity (never on a timer). Renews the idle " +
            "window; the absolute limit (8 hours since sign-in) never moves. No request body.",
          security: COOKIE,
          responses: {
            ...success(200, "The session's timing after this activity.", ref("SessionTiming")),
            ...errors([401, 500], {
              401: "UNAUTHENTICATED — the session expired, went idle or was signed out.",
            }),
          },
        },
      },
      "/api/jobs/accrual": Object.fromEntries(
        (["get", "post"] as const).map((method) => [
          method,
          {
            tags: ["Jobs"],
            operationId: method === "get" ? "runAccrualCron" : "runAccrualManual",
            summary:
              method === "get" ? "Monthly accrual (Vercel Cron)" : "Monthly accrual (manual run)",
            description:
              "Bearer token = the server's CRON_SECRET, compared in constant time before any " +
              "database access; refused when it isn't configured. Idempotent: each month is " +
              "claimed once, missed months are caught up (up to a limit).",
            security: [{ bearerAuth: [] }],
            responses: {
              ...success(200, "Accrued (or already up to date).", ref("AccrualResult")),
              ...errors([401, 409, 500], {
                401: "UNAUTHENTICATED — missing or wrong Bearer token.",
                409: "CONFLICT — too many missed months; manual review required.",
              }),
            },
          },
        ]),
      ),
      "/api/jobs/resolution-expiry": Object.fromEntries(
        (["get", "post"] as const).map((method) => [
          method,
          {
            tags: ["Jobs"],
            operationId: method === "get" ? "runResolutionExpiryCron" : "runResolutionExpiryManual",
            summary:
              method === "get"
                ? "Resolution expiry (Vercel Cron)"
                : "Resolution expiry (manual run)",
            description:
              "Bearer token = the server's CRON_SECRET, compared in constant time before any " +
              "database access; refused when it isn't configured. Every proposal past its " +
              "deadline is converted to Unpaid (clamped to the current deficit; nothing is " +
              "recovered) and closed, and the employee and HR are notified — one transaction " +
              "per proposal. Proposals being answered at that moment are skipped and retried on " +
              "the next run. Idempotent.",
            security: [{ bearerAuth: [] }],
            responses: {
              ...success(
                200,
                "Expired proposals converted (or nothing due).",
                ref("ResolutionExpiryResult"),
              ),
              ...errors([401, 500], {
                401: "UNAUTHENTICATED — missing or wrong Bearer token.",
              }),
            },
          },
        ]),
      ),
      "/api/jobs/notifications": Object.fromEntries(
        (["get", "post"] as const).map((method) => [
          method,
          {
            tags: ["Jobs"],
            operationId:
              method === "get" ? "runNotificationNudgesCron" : "runNotificationNudgesManual",
            summary:
              method === "get"
                ? "Notification nudges (Vercel Cron)"
                : "Notification nudges (manual run)",
            description:
              "Bearer token = the server's CRON_SECRET, compared in constant time before any " +
              "database access; refused when it isn't configured. In-app only (no email): " +
              "reminds the current approvers of requests pending over 3 days (once per UTC " +
              "day), employees whose resolution deadline is under 24 hours away (once), and " +
              "every HR Admin when the month's accrual is missing from the 2nd (once per UTC " +
              "month). One transaction; repeated or overlapping runs never duplicate a reminder.",
            security: [{ bearerAuth: [] }],
            responses: {
              ...success(200, "Nudges written (or nothing due).", ref("NudgeResult")),
              ...errors([401, 500], {
                401: "UNAUTHENTICATED — missing or wrong Bearer token.",
              }),
            },
          },
        ]),
      ),
    },
    components: {
      schemas: components(),
      securitySchemes: {
        cookieAuth: {
          type: "apiKey",
          in: "cookie",
          name: "lt-session",
          description:
            "The signed session cookie set when you sign in on the website (httpOnly, " +
            "same-origin). Sign-in is not an API endpoint.",
        },
        bearerAuth: {
          type: "http",
          scheme: "bearer",
          description:
            "The scheduled jobs' shared secret (CRON_SECRET). Used only by /api/jobs/accrual, " +
            "/api/jobs/resolution-expiry and /api/jobs/notifications.",
        },
      },
    },
  };
}
