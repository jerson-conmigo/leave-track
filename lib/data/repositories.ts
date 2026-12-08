import "server-only";
import type {
  RecoveryScheduleRow,
  ResolutionEventView,
  ResolutionGroup,
  ResolutionQueueRow,
  ResolutionView,
} from "@/lib/resolutions/types";
import type { Notification } from "@/lib/notifications/types";
import type {
  PayrollRecordView,
  WorkRequestEventView,
  WorkRequestView,
} from "@/lib/work-requests/types";
import { getSql } from "@/lib/db/postgres";
import type { Page, PageRequest } from "@/lib/pagination/page";
import type { SortOf, TablePage, TableRequest } from "@/lib/pagination/offset";
import { logger } from "@/lib/logger";
import { mockRepository } from "@/lib/data/mock/repository";
import { createPostgresRepository } from "@/lib/data/postgres-repository";
import type {
  AuditEntryView,
  AuditEventFilter,
  MyRequestFilter,
  QueueFilter,
  ResolutionEventFilter,
  AuditFilter,
  AuditHistoryFilter,
  BalanceSummary,
  EmployeeAuditHistory,
  HolidayView,
  LeaveRequestView,
  LeaveType,
  OrgStats,
  PolicyCalendar,
  PolicyVersionView,
  PolicyView,
  TeamRequestView,
  User,
} from "@/lib/data/types";

/**
 * Data-access contract for the whole app. Pages depend ONLY on this interface.
 *
 * Source is chosen by the SAME switch as the write path (lib/db/postgres.ts →
 * getSql()), so reads and writes can never point at different stores:
 *   DATABASE_URL set   → Postgres for every method (createPostgresRepository;
 *                        migration completed in TASK-015 — backlog B13 closed)
 *   DATABASE_URL unset → in-memory mock (`mockRepository`)
 * Rules for the Postgres implementation:
 *   - `listTeamRequests` MUST filter `WHERE public.can_decide(:approverId, <requester>)` in SQL
 *     (BR-02/BR-10, TASK-026) — tests/data/postgres-repository.test.ts asserts it structurally.
 *   - Every leave_requests read MUST exclude `is_deleted = true`; never hard-delete.
 */
export interface LeaveRepository {
  getUserById(id: string): Promise<User | null>;
  /**
   * The user linked to a Supabase Auth identity (users.auth_user_id, set only when an
   * administrator invites them — TASK-024). Never matches by email. Null if unlinked.
   */
  getUserByAuthUserId(authUserId: string): Promise<User | null>;
  listUsers(): Promise<User[]>;
  /**
   * TASK-045 (Phase D) — is there anyone who may decide this person's requests (has_approver,
   * BR-10)? False hides New request, My requests, Balance and Weekend & holiday work.
   */
  canBeApproved(userId: string): Promise<boolean>;
  listLeaveTypes(): Promise<LeaveType[]>;
  getBalances(userId: string): Promise<BalanceSummary[]>;
  listMyRequests(userId: string): Promise<LeaveRequestView[]>;
  listTeamRequests(approverId: string, opts?: { status?: "pending" }): Promise<TeamRequestView[]>;
  /** All-employees event log, newest first, capped at AUDIT_LOG_LIMIT. */
  listAudit(filter: AuditFilter): Promise<AuditEntryView[]>;
  /**
   * TASK-050 (US-23) — keyset-paged, filtered forms of the lists above (newest first: timestamp
   * desc, id asc; ADR-LeaveTrack-E017). The capped / unpaged methods are unchanged. `after` is a
   * decoded cursor; `nextCursor` is null when nothing older exists. Scope is applied in SQL
   * exactly as in the unpaged forms, whatever the cursor or filters say.
   */
  listMyRequestsPage(
    userId: string,
    filter: MyRequestFilter,
    page: PageRequest,
  ): Promise<Page<LeaveRequestView>>;
  /** The PENDING approvals queue only: `WHERE public.can_decide(:approverId, …)`. */
  listTeamRequestsPage(
    approverId: string,
    filter: QueueFilter,
    page: PageRequest,
  ): Promise<Page<TeamRequestView>>;
  /** Everyone whose requests `approverId` may decide (the approvals person filter), by name. */
  listDecidablePeople(approverId: string): Promise<{ id: string; name: string }[]>;
  /** HR audit event log, paged. Date filters use the UTC date of the event, as `listAudit`. */
  listAuditPage(filter: AuditEventFilter, page: PageRequest): Promise<Page<AuditEntryView>>;
  /** HR resolution events, paged (same employee / date rules as `listResolutionEvents`). */
  listResolutionEventsPage(
    filter: ResolutionEventFilter,
    page: PageRequest,
  ): Promise<Page<ResolutionEventView>>;
  /** One employee's non-deleted requests with decisions and events; null if no such user. */
  getEmployeeAuditHistory(
    userId: string,
    filter?: AuditHistoryFilter,
  ): Promise<EmployeeAuditHistory | null>;
  /** TASK-039: every (user, type) with a live version — current rate, next scheduled change. */
  listPolicies(now?: Date): Promise<PolicyView[]>;
  /** TASK-039 (HR only): one (user, type)'s version history, newest effective month first. */
  listPolicyVersions(userId: string, leaveTypeId: string): Promise<PolicyVersionView[]>;
  /** TASK-039: the current UTC month and whether it has been accrued (no changes into it). */
  getPolicyCalendar(now?: Date): Promise<PolicyCalendar>;
  /**
   * TASK-038: the holiday calendar (live and removed), by date. Every signed-in user may read it
   * (the request form's preview); only HR Admins change it (lib/holidays).
   */
  listHolidays(): Promise<HolidayView[]>;
  /** TASK-038 Phase B: the employee's OWN work requests, newest first (scoped in SQL). */
  listMyWorkRequests(userId: string): Promise<WorkRequestView[]>;
  /** TASK-038 Phase B: work requests the approver may decide (public.can_decide), newest first. */
  listTeamWorkRequests(
    approverId: string,
    opts?: { status?: "pending" },
  ): Promise<WorkRequestView[]>;
  /** TASK-038 Phase B (HR only): every work request, newest first. */
  listAllWorkRequests(): Promise<WorkRequestView[]>;
  /** TASK-038 Phase B: one work request's append-only history, oldest first. */
  listWorkRequestEvents(workRequestId: string): Promise<WorkRequestEventView[]>;
  /** TASK-038 Phase B (HR only): cash compensation records, newest first. */
  listPayrollRecords(): Promise<PayrollRecordView[]>;
  /** `now` defines "this month" (UTC); injectable for tests. */
  getOrgStats(now?: Date): Promise<OrgStats>;
  /**
   * TASK-030: the session user's own notifications, newest first. MUST filter
   * `WHERE recipient_id = :recipientId` in SQL (a user only ever sees their own rows).
   */
  listNotifications(recipientId: string, opts?: { limit?: number }): Promise<Notification[]>;
  /** TASK-030: how many of the user's own notifications are unread (the header bell). */
  countUnreadNotifications(recipientId: string): Promise<number>;
  /**
   * TASK-083: how many leave and weekend/holiday work requests wait for this approver's decision
   * (the header's Approvals badge and the Approvals tabs). MUST be scoped in SQL by
   * `public.can_decide(:approverId, <requester>)`, like `listTeamRequests`.
   */
  countPendingApprovals(approverId: string): Promise<{ leave: number; work: number }>;
  /** TASK-032 (HR only): tracked balances below 0 with no open resolution — "Needs proposal". */
  listResolutionQueue(): Promise<ResolutionQueueRow[]>;
  /** TASK-032 (HR only): resolutions by tab — awaiting (proposed), declined, history (closed). */
  listResolutions(group: ResolutionGroup): Promise<ResolutionView[]>;
  /** TASK-033: the employee's OWN latest resolution (open, or closed in the last 30 days). */
  getMyResolution(userId: string): Promise<ResolutionView | null>;
  /**
   * TASK-036 (US-12 AC3): the user's OWN recovery schedule rows (accepted/finalized
   * resolutions), by period. MUST filter `WHERE r.user_id = :userId` in SQL.
   */
  getMyRecoverySchedule(userId: string): Promise<RecoveryScheduleRow[]>;
  /**
   * TASK-036: ids of the user's OWN approved requests whose approval took that balance below
   * zero (the approval ledger row's balance_after < 0) — the request-list annotation.
   */
  listOverdrawnRequestIds(userId: string): Promise<string[]>;
  /**
   * TASK-072 (ADR-LeaveTrack-E018) — numbered pages with server-side sorting for the screens.
   * Rows, total and newer-records count share one scope and filter condition in SQL.
   */
  listMyRequestsTable(
    userId: string,
    filter: MyRequestFilter,
    request: TableRequest<SortOf<"mine">>,
  ): Promise<TablePage<LeaveRequestView>>;
  /** The PENDING queue only: `WHERE public.can_decide(:approverId, …)`. */
  listTeamRequestsTable(
    approverId: string,
    filter: QueueFilter,
    request: TableRequest<SortOf<"queue">>,
  ): Promise<TablePage<TeamRequestView>>;
  listAuditTable(
    filter: AuditEventFilter,
    request: TableRequest<SortOf<"audit">>,
  ): Promise<TablePage<AuditEntryView>>;
  listResolutionEventsTable(
    filter: ResolutionEventFilter,
    request: TableRequest<SortOf<"res">>,
  ): Promise<TablePage<ResolutionEventView>>;
  /** TASK-073 (HR only, like listHolidays' and listPolicies' screens). */
  listHolidaysTable(request: TableRequest<SortOf<"holidays">>): Promise<TablePage<HolidayView>>;
  listPoliciesTable(
    request: TableRequest<SortOf<"policies">>,
    now?: Date,
  ): Promise<TablePage<PolicyView>>;
  /** TASK-073 (HR only). The queue is the current state: it has no "newer records". */
  listResolutionQueueTable(
    request: TableRequest<SortOf<"resolutionQueue">>,
  ): Promise<TablePage<ResolutionQueueRow>>;
  listResolutionsTable(
    group: ResolutionGroup,
    request: TableRequest<SortOf<"resolutions">>,
  ): Promise<TablePage<ResolutionView>>;
  /** TASK-073: own rows only. */
  listMyWorkRequestsTable(
    userId: string,
    request: TableRequest<SortOf<"work">>,
  ): Promise<TablePage<WorkRequestView>>;
  /** TASK-073 (HR only, like the unpaged lists). */
  listAllWorkRequestsTable(
    request: TableRequest<SortOf<"work">>,
  ): Promise<TablePage<WorkRequestView>>;
  /** TASK-073: the PENDING work requests this person may decide (`public.can_decide`). */
  listTeamWorkRequestsTable(
    approverId: string,
    request: TableRequest<SortOf<"work">>,
  ): Promise<TablePage<WorkRequestView>>;
  listPayrollRecordsTable(
    request: TableRequest<SortOf<"payroll">>,
  ): Promise<TablePage<PayrollRecordView>>;
  /** TASK-073: the recipient's own notifications only, newest first. */
  listNotificationsTable(
    recipientId: string,
    request: TableRequest<SortOf<"notifications">>,
  ): Promise<TablePage<Notification>>;
  /** TASK-036 (HR only, AC2): resolution events for /audit, newest first, capped. */
  listResolutionEvents(filter: AuditFilter): Promise<ResolutionEventView[]>;
}

function selectRepository(): LeaveRepository {
  const sql = getSql();
  logger.info({ reads: sql ? "postgres" : "memory" }, "repository source selected");
  return sql ? createPostgresRepository(sql) : mockRepository;
}

export const repository: LeaveRepository = selectRepository();
