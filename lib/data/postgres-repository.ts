import { availableForRequest, buildBalanceSummaries } from "@/lib/data/balance";
import { phtMonthBounds } from "@/lib/time";
import { RESOLUTION_GROUP_STATUSES, type ResolutionEventAction } from "@/lib/resolutions/types";
import {
  RESOLUTION_VIEW_COLUMNS,
  RESOLUTION_VIEW_FROM,
  RESOLUTION_VIEW_SQL,
  type ResolutionViewRow,
  toResolutionEventView,
  toResolutionView,
} from "@/lib/resolutions/views";
import type { Notification } from "@/lib/notifications/types";
import { currentPeriod } from "@/lib/accrual/periods";

import type { LeaveRepository } from "@/lib/data/repositories";
import {
  AUDIT_LOG_LIMIT,
  type AuditAction,
  type AuditEntryView,
  type TeamRequestView,
  type HolidayKind,
  type LeaveType,
  type LeaveTypeName,
  type RequestStatus,
  type Role,
  type User,
} from "@/lib/data/types";
import { cursorTs, numbered } from "@/lib/data/numbered";
import { toRequestView } from "@/lib/data/views";
import { clampPageSize, filterRecord, toPage } from "@/lib/pagination/page";
import { type SortOf, type TablePage, type TableRequest } from "@/lib/pagination/offset";
import { type SqlClient, toIso, toNumber } from "@/lib/db/sql";
import {
  PAYROLL_COLUMNS,
  type PayrollRow,
  toPayrollRecord,
  toWorkRequest,
  WORK_REQUEST_COLUMNS,
  type WorkRequestRow,
} from "@/lib/work-requests/postgres-store";
import type {
  PayrollRecord,
  WorkRequestEventView,
  WorkRequestView,
} from "@/lib/work-requests/types";

type UserRow = {
  id: string;
  name: string;
  email: string;
  role: Role;
  manager_id: string | null;
  is_active: boolean;
  sessions_valid_after: unknown;
  first_name: string;
  last_name: string;
};
const USER_COLUMNS = `id, name, email, role::text, manager_id, is_active, sessions_valid_after,
  first_name, last_name`;
const toUser = (r: UserRow): User => ({
  id: r.id,
  name: r.name,
  email: r.email,
  role: r.role,
  managerId: r.manager_id,
  isActive: r.is_active,
  firstName: r.first_name,
  lastName: r.last_name,
  // Present only once set (optional on User, like the mock store).
  ...(r.sessions_valid_after == null ? {} : { sessionsValidAfter: toIso(r.sessions_valid_after) }),
});

/**
 * Row -> view mapping, shared by the capped lists and their TASK-050 paged forms so the two can
 * never drift apart.
 */
type RequestRow = {
  id: string;
  type_name: LeaveTypeName;
  start_date: string;
  end_date: string;
  days: number; // TASK-038: stored at submission
  reason: string;
  status: RequestStatus;
  created_at: unknown;
  decided_at: unknown;
  decided_by_name: string | null;
  awaiting: string | null;
};
type TeamRow = RequestRow & {
  user_id: string;
  leave_type_id: string;
  tracks_balance: boolean;
  employee_name: string;
  employee_email: string;
};
type QueueBalanceRow = { user_id: string; leave_type_id: string; balance: unknown };
type QueuePendingRow = {
  id: string;
  user_id: string;
  leave_type_id: string;
  start_date: string;
  end_date: string;
  days: number;
};
type AuditRow = {
  id: string;
  request_id: string;
  employee_name: string;
  type_name: LeaveTypeName;
  start_date: string;
  end_date: string;
  days: number;
  action: AuditAction;
  actor_name: string;
  occurred_at: unknown;
  request_decided: boolean;
};
type ResolutionEventRow = {
  id: string;
  resolution_id: string;
  employee_name: string;
  type_name: LeaveTypeName;
  action: ResolutionEventAction;
  actor_name: string | null;
  balance_before: unknown;
  balance_after: unknown;
  details: Record<string, unknown>;
  reason: string | null;
  occurred_at: unknown;
};

const requestViewOf = (r: RequestRow) =>
  toRequestView(
    {
      id: r.id,
      startDate: r.start_date,
      endDate: r.end_date,
      days: r.days,
      reason: r.reason,
      status: r.status,
      createdAt: toIso(r.created_at),
      decidedAt: r.decided_at == null ? null : toIso(r.decided_at),
    },
    r.type_name,
    r.decided_by_name,
    r.awaiting,
  );

/** `balances` and `pending` must cover EVERY pending request of the row's person, not a page. */
function teamViewOf(
  r: TeamRow,
  balances: QueueBalanceRow[],
  pending: QueuePendingRow[],
): TeamRequestView {
  return {
    ...requestViewOf(r),
    employee: { id: r.user_id, name: r.employee_name, email: r.employee_email },
    balanceAvailable: availableForRequest({
      tracksBalance: r.tracks_balance,
      confirmed: (() => {
        const b = balances.find(
          (x) => x.user_id === r.user_id && x.leave_type_id === r.leave_type_id,
        );
        return b ? toNumber(b.balance) : undefined;
      })(),
      pendingRanges: pending
        .filter((p) => p.user_id === r.user_id)
        .map((p) => ({
          id: p.id,
          leaveTypeId: p.leave_type_id,
          startDate: p.start_date,
          endDate: p.end_date,
          days: p.days,
        })),
      request: { id: r.id, leaveTypeId: r.leave_type_id },
    }),
  };
}

const auditViewOf = (r: AuditRow): AuditEntryView => ({
  id: r.id,
  requestId: r.request_id,
  employeeName: r.employee_name,
  leaveType: r.type_name,
  startDate: r.start_date,
  endDate: r.end_date,
  days: r.days, // TASK-038: stored at submission
  action: r.action,
  actorName: r.actor_name,
  occurredAt: toIso(r.occurred_at),
  requestDecided: r.request_decided,
});

const resolutionEventOf = (e: ResolutionEventRow) => {
  const n = (v: unknown) => (v === null ? null : toNumber(v));
  return toResolutionEventView({
    id: e.id,
    resolutionId: e.resolution_id,
    employeeName: e.employee_name,
    leaveType: e.type_name,
    action: e.action,
    actorName: e.actor_name,
    balanceBefore: n(e.balance_before),
    balanceAfter: n(e.balance_after),
    details: e.details ?? {},
    reason: e.reason,
    occurredAt: toIso(e.occurred_at),
  });
};

// ── TASK-050 keyset pagination (ADR-LeaveTrack-E017) ──────────────────────────

/**
 * Rows after the cursor in (timestamp desc, id asc) order. The time is bound as TEXT and cast in
 * SQL, so no driver can treat it as a Date and drop microseconds (a safeguard: postgres.js 4.1.1
 * passed a STRING through intact either way when measured). The redundant `<=` bound lets an index
 * range-scan; a null `$pTs` is the newest page.
 */
const afterCursor = (ts: string, id: string, pTs: number, pId: number) =>
  `($${pTs}::text is null or (${ts} <= $${pTs}::text::timestamptz
              and (${ts} < $${pTs}::text::timestamptz or ${id} > $${pId}::uuid)))`;

type PolicyRow = {
  user_id: string;
  user_name: string;
  role: Role;
  leave_type_id: string;
  type_name: LeaveTypeName;
  current_rate: unknown;
  next_id: string | null;
  next_rate: unknown;
  next_from: string | null;
  recoveries: { period: string; amount: number }[];
};

const policyViewOf = (r: PolicyRow) => ({
  id: `${r.user_id}:${r.leave_type_id}`,
  userId: r.user_id,
  userName: r.user_name,
  role: r.role,
  leaveTypeId: r.leave_type_id,
  leaveType: r.type_name,
  accrualPerMonth: r.current_rate === null ? null : toNumber(r.current_rate),
  scheduled:
    r.next_id === null
      ? null
      : {
          versionId: r.next_id,
          accrualPerMonth: toNumber(r.next_rate),
          effectiveFrom: r.next_from!,
        },
  upcomingRecoveries: r.recoveries.map((x) => ({
    period: x.period,
    amount: toNumber(x.amount),
  })),
});

/** TASK-039 / TASK-073: one row per (user, type); `$1` is the current period. */
const POLICY_COLUMNS = `u.id user_id, u.name user_name, u.role::text, t.id leave_type_id,
              t.name type_name, cur.accrual_per_month current_rate,
              nxt.id next_id, nxt.accrual_per_month next_rate, nxt.effective_from::text next_from,
              coalesce((
                select jsonb_agg(jsonb_build_object('period', rc.period::text, 'amount', rc.amount)
                                 order by rc.period, rc.resolution_id)
                  from balance_recoveries rc
                  join balance_resolutions r on r.id = rc.resolution_id
                 where r.user_id = pairs.user_id and r.leave_type_id = pairs.leave_type_id
                   and r.status in ('accepted', 'finalized') and rc.applied_at is null
              ), '[]'::jsonb) recoveries`;
const POLICY_JOINS = `
         join users u on u.id = pairs.user_id
         join leave_types t on t.id = pairs.leave_type_id
         left join public.policy_rates_at($1::date) cur
           on cur.user_id = pairs.user_id and cur.leave_type_id = pairs.leave_type_id
         left join lateral (
           select v.id, v.accrual_per_month, v.effective_from
             from leave_policy_versions v
            where v.user_id = pairs.user_id and v.leave_type_id = pairs.leave_type_id
              and v.withdrawn_at is null and v.effective_from > $1::date
            order by v.effective_from limit 1
         ) nxt on true`;

type HolidayRow = {
  id: string;
  holiday_date: string;
  name: string;
  kind: HolidayKind;
  created_by: string | null;
  created_at: unknown;
  removed_at: unknown;
  removed_by: string | null;
  created_by_name: string | null;
  removed_by_name: string | null;
};

const HOLIDAY_COLUMNS = `h.id, h.holiday_date::text, h.name, h.kind, h.created_by, h.created_at,
                h.removed_at, h.removed_by, c.name created_by_name, r.name removed_by_name`;
const HOLIDAY_FROM = `holidays h
  left join users c on c.id = h.created_by
  left join users r on r.id = h.removed_by`;

const holidayViewOf = (h: HolidayRow) => ({
  id: h.id,
  date: h.holiday_date,
  name: h.name,
  kind: h.kind,
  createdBy: h.created_by,
  createdAt: toIso(h.created_at),
  removedAt: h.removed_at === null ? null : toIso(h.removed_at),
  removedBy: h.removed_by,
  createdByName: h.created_by_name,
  removedByName: h.removed_by_name,
});

type QueueRow = {
  user_id: string;
  user_name: string;
  leave_type_id: string;
  type_name: LeaveTypeName;
  balance: unknown;
  accrual: unknown;
};
const QUEUE_COLUMNS = `u.id user_id, u.name user_name, t.id leave_type_id, t.name type_name,
  b.balance, coalesce(p.accrual_per_month, 0) accrual`;
/** `$1` is the current period. */
const QUEUE_FROM = `leave_balances b
  join users u on u.id = b.user_id
  join leave_types t on t.id = b.leave_type_id
  left join public.policy_rates_at($1::date) p
    on p.user_id = b.user_id and p.leave_type_id = b.leave_type_id`;
// TASK-038: never CTO (D-6).
const QUEUE_WHERE = `t.tracks_balance and t.accrues and b.balance < 0 and $1::date is not null
  and not exists (select 1 from balance_resolutions r
                   where r.user_id = b.user_id and r.leave_type_id = b.leave_type_id
                     and r.status in ('proposed', 'declined'))`;
const queueRowOf = (r: QueueRow) => ({
  userId: r.user_id,
  userName: r.user_name,
  leaveTypeId: r.leave_type_id,
  leaveType: r.type_name,
  balance: toNumber(r.balance),
  deficit: -toNumber(r.balance),
  accrualPerMonth: toNumber(r.accrual),
});

type WorkRow = WorkRequestRow & {
  employee_name: string;
  decided_by_name: string | null;
  payroll_id: string | null;
  payroll_status: PayrollRecord["status"] | null;
  payroll_processed_at: unknown;
  payroll_processed_by_name: string | null;
  payroll_reference: string | null;
  cover_type: string | null;
  cover_start: string | null;
  cover_end: string | null;
  cover_status: "pending" | "approved" | null;
  has_exception: boolean;
};
const WORK_COLUMNS = `${WORK_REQUEST_COLUMNS}, u.name employee_name, d.name decided_by_name,
              p.id payroll_id, p.status payroll_status, p.processed_at payroll_processed_at,
              pb.name payroll_processed_by_name, p.payroll_reference,
              cl.type_name cover_type, cl.start_date cover_start, cl.end_date cover_end,
              cl.status cover_status,
              exists (select 1 from work_conflict_exceptions e
                       where e.user_id = w.user_id and e.work_date = w.work_date
                         and e.disposition = 'keep_both') has_exception`;
const WORK_FROM = `work_requests w
         join users u on u.id = w.user_id
         left join users d on d.id = w.decided_by
         left join payroll_compensation_records p on p.work_request_id = w.id
         left join users pb on pb.id = p.processed_by
         -- TASK-060: live leave whose calendar range covers the date (the approver's warning)
         left join lateral (
           select t.name type_name, lr.start_date::text start_date, lr.end_date::text end_date,
                  lr.status::text status
             from leave_requests lr
             join leave_types t on t.id = lr.leave_type_id
            where lr.user_id = w.user_id and lr.status in ('pending', 'approved')
              and not lr.is_deleted and w.work_date between lr.start_date and lr.end_date
            order by lr.start_date limit 1
         ) cl on true`;
const workViewOf = (r: WorkRow): WorkRequestView => ({
  ...toWorkRequest(r),
  employeeName: r.employee_name,
  decidedByName: r.decided_by_name,
  coveringLeave: r.cover_type
    ? {
        leaveType: r.cover_type,
        startDate: r.cover_start!,
        endDate: r.cover_end!,
        status: r.cover_status!,
      }
    : null,
  hasException: r.has_exception,
  payroll: r.payroll_id
    ? {
        id: r.payroll_id,
        status: r.payroll_status!,
        processedAt: r.payroll_processed_at == null ? null : toIso(r.payroll_processed_at),
        processedByName: r.payroll_processed_by_name,
        payrollReference: r.payroll_reference,
      }
    : null,
});

type PayrollViewRow = PayrollRow & { employee_name: string; processed_by_name: string | null };
const PAYROLL_VIEW_COLUMNS = `${PAYROLL_COLUMNS}, u.name employee_name, pb.name processed_by_name`;
const PAYROLL_FROM = `payroll_compensation_records p
  join users u on u.id = p.user_id
  left join users pb on pb.id = p.processed_by`;
const payrollViewOf = (r: PayrollViewRow) => ({
  ...toPayrollRecord(r),
  employeeName: r.employee_name,
  processedByName: r.processed_by_name,
});

type NotificationRow = {
  id: string;
  recipient_id: string;
  type: Notification["type"];
  payload: Notification["payload"];
  read_at: unknown;
  created_at: unknown;
};
const NOTIFICATION_COLUMNS = `id, recipient_id, type, payload, read_at, created_at`;
const notificationOf = (r: NotificationRow) =>
  ({
    id: r.id,
    recipientId: r.recipient_id,
    type: r.type,
    payload: r.payload,
    readAt: r.read_at == null ? null : toIso(r.read_at),
    createdAt: toIso(r.created_at),
  }) as Notification;

/**
 * LeaveRepository over Postgres (ADR-LeaveTrack-E003). Every method reads
 * Postgres (migration completed in TASK-015 — backlog B13 closed).
 * All SQL is parameterised; enums are sent and read as text; soft-deleted
 * requests are excluded from every read (rows themselves are never deleted).
 * Date filters use `public.pht_date(ts)` (Philippine date, TASK-065) — identical to lib/time.ts phtDateOf.
 */
export function createPostgresRepository(sql: SqlClient): LeaveRepository {
  async function listLeaveTypes(): Promise<LeaveType[]> {
    const rows = await sql.query<{
      id: string;
      name: LeaveTypeName;
      tracks_balance: boolean;
      max_backdate_days: number;
      accrues: boolean;
    }>(
      `select id, name, tracks_balance, max_backdate_days, accrues from leave_types
       order by array_position(array['Vacation', 'Sick', 'Unpaid', 'CTO'], name), name`,
    );
    return rows.map((r) => ({
      id: r.id,
      name: r.name,
      tracksBalance: r.tracks_balance,
      maxBackdateDays: r.max_backdate_days,
      accrues: r.accrues,
    }));
  }

  /** TASK-038 Phase B — work requests matching `where` (parameterised), newest first. */
  async function listWorkRequests(where: string, params: unknown[]): Promise<WorkRequestView[]> {
    const rows = await sql.query<WorkRow>(
      `select ${WORK_COLUMNS} from ${WORK_FROM}
        where ${where}
        order by w.created_at desc, w.id`,
      params,
    );
    return rows.map(workViewOf);
  }

  async function workRequestsTable(
    where: string,
    params: string[],
    request: TableRequest<SortOf<"work">>,
  ): Promise<TablePage<WorkRequestView>> {
    const page = await numbered<WorkRow, SortOf<"work">>(sql, request, {
      select: WORK_COLUMNS,
      from: WORK_FROM,
      where,
      params,
      ts: "w.created_at",
      id: "w.id",
      sorts: {
        requested: "w.created_at",
        employee: "lower(u.name)",
        worked: "w.work_date",
        status: "w.status::text",
      },
    });
    return { ...page, items: page.items.map(workViewOf) };
  }

  /** "Available" counts ALL of each shown person's pending requests, not just this page's. */
  async function queueViewer(approverId: string, rows: TeamRow[]) {
    const people = [...new Set(rows.map((r) => r.user_id))];
    const [balances, pending] =
      people.length === 0
        ? [[], []]
        : await Promise.all([
            sql.query<QueueBalanceRow>(
              `select b.user_id, b.leave_type_id, b.balance
                 from leave_balances b
                where public.can_decide($1, b.user_id) and b.user_id = any($2::uuid[])`,
              [approverId, people],
            ),
            sql.query<QueuePendingRow>(
              `select r.id, r.user_id, r.leave_type_id, r.start_date::text, r.end_date::text, r.days
                 from leave_requests r
                where public.can_decide($1, r.user_id) and r.status = 'pending'
                  and not r.is_deleted and r.user_id = any($2::uuid[])`,
              [approverId, people],
            ),
          ]);
    return (r: TeamRow) => teamViewOf(r, balances, pending);
  }

  return {
    async getUserById(id) {
      const [row] = await sql.query<UserRow>(`select ${USER_COLUMNS} from users where id = $1`, [
        id,
      ]);
      return row ? toUser(row) : null;
    },

    async getUserByAuthUserId(authUserId) {
      const [row] = await sql.query<UserRow>(
        `select ${USER_COLUMNS} from users where auth_user_id = $1`,
        [authUserId],
      );
      return row ? toUser(row) : null;
    },

    async canBeApproved(userId) {
      const [row] = await sql.query<{ ok: boolean }>(`select public.has_approver($1) ok`, [userId]);
      return row?.ok === true;
    },

    async listUsers() {
      return (await sql.query<UserRow>(`select ${USER_COLUMNS} from users order by id`)).map(
        toUser,
      );
    },

    listLeaveTypes,

    async getBalances(userId) {
      const [leaveTypes, balances, policies, pending, [accrual]] = await Promise.all([
        listLeaveTypes(),
        sql.query<{ leave_type_id: string; balance: unknown }>(
          `select leave_type_id, balance from leave_balances where user_id = $1`,
          [userId],
        ),
        // TASK-039: the rate in effect THIS month (public.policy_rates_at).
        sql.query<{ leave_type_id: string; accrual_per_month: unknown }>(
          `select leave_type_id, accrual_per_month from public.policy_rates_at($2::date)
            where user_id = $1`,
          [userId, currentPeriod(new Date())],
        ),
        sql.query<{ leave_type_id: string; start_date: string; end_date: string; days: number }>(
          `select leave_type_id, start_date::text, end_date::text, days from leave_requests
           where user_id = $1 and status = 'pending' and not is_deleted`,
          [userId],
        ),
        // AC1: "as of the last completed accrual run" — not balance.updated_at,
        // which approvals also change (TASK-014).
        sql.query<{ ran_at: unknown }>(`select max(ran_at) ran_at from accrual_runs`),
      ]);
      return buildBalanceSummaries({
        leaveTypes,
        balances: balances.map((b) => ({
          leaveTypeId: b.leave_type_id,
          balance: toNumber(b.balance),
        })),
        policies: policies.map((p) => ({
          leaveTypeId: p.leave_type_id,
          accrualPerMonth: toNumber(p.accrual_per_month),
        })),
        pendingRanges: pending.map((p) => ({
          leaveTypeId: p.leave_type_id,
          startDate: p.start_date,
          endDate: p.end_date,
          days: p.days,
        })),
        lastAccrualAt: accrual?.ran_at == null ? null : toIso(accrual.ran_at),
      });
    },

    async listMyRequests(userId) {
      // Served by leave_requests_user_created_idx (user_id, created_at desc).
      const rows = await sql.query<RequestRow>(
        `select r.id, t.name type_name, r.start_date::text, r.end_date::text, r.days, r.reason,
                r.status::text, r.created_at, r.decided_at, d.name decided_by_name,
                case when r.status = 'pending' then public.approver_label(r.user_id) end awaiting
         from leave_requests r
         join leave_types t on t.id = r.leave_type_id
         left join users d on d.id = r.decided_by
         where r.user_id = $1 and not r.is_deleted
         order by r.created_at desc`,
        [userId],
      );
      return rows.map(requestViewOf);
    },

    /**
     * Approvals queue (US-04, US-15, BR-02, BR-10). EVERY statement is scoped in SQL by
     * `public.can_decide($1, <requester>)` with the session user's id — never filtered in app
     * code (TASK-026: a manager's reports; for an HR Admin the managers reporting to them and HR
     * peers without a manager; never the viewer's own requests). Scope is read from the users
     * table at query time, so an org-chart change moves pending requests to the new approver's
     * queue (US-04 AC2 / US-15 AC5). Three round trips regardless of team size.
     */
    async listTeamRequests(approverId, opts) {
      const status = opts?.status ?? null;
      const [rows, balances, pending] = await Promise.all([
        sql.query<TeamRow>(
          `select r.id, r.user_id, r.leave_type_id, t.name type_name, t.tracks_balance,
                  r.start_date::text, r.end_date::text, r.days, r.reason, r.status::text,
                  r.created_at, r.decided_at, d.name decided_by_name,
                  u.name employee_name, u.email employee_email,
                  case when r.status = 'pending' then public.approver_label(r.user_id) end awaiting
           from leave_requests r
           join users u on u.id = r.user_id
           join leave_types t on t.id = r.leave_type_id
           left join users d on d.id = r.decided_by
           where public.can_decide($1, r.user_id) and not r.is_deleted
             and ($2::text is null or r.status::text = $2::text)
           order by r.created_at desc`,
          [approverId, status],
        ),
        sql.query<QueueBalanceRow>(
          `select b.user_id, b.leave_type_id, b.balance
           from leave_balances b
           where public.can_decide($1, b.user_id)`,
          [approverId],
        ),
        sql.query<QueuePendingRow>(
          `select r.id, r.user_id, r.leave_type_id, r.start_date::text, r.end_date::text, r.days
           from leave_requests r
           where public.can_decide($1, r.user_id) and r.status = 'pending' and not r.is_deleted`,
          [approverId],
        ),
      ]);
      return rows.map((r) => teamViewOf(r, balances, pending));
    },

    /** All-employees event log, newest first, capped. /audit uses listAuditPage (TASK-050). */
    async listAudit(filter) {
      const rows = await sql.query<AuditRow>(
        `select a.id, r.id request_id, e.name employee_name, t.name type_name,
                r.start_date::text, r.end_date::text, r.days, a.action::text, act.name actor_name,
                a.occurred_at, r.decided_at is not null request_decided
           from audit_log a
           join leave_requests r on r.id = a.leave_request_id
           join users e on e.id = r.user_id
           join leave_types t on t.id = r.leave_type_id
           join users act on act.id = a.actor_id
          where not r.is_deleted
            and ($1::uuid is null or r.user_id = $1::uuid)
            and ($2::date is null or public.pht_date(a.occurred_at) >= $2::date)
            and ($3::date is null or public.pht_date(a.occurred_at) <= $3::date)
          order by a.occurred_at desc, a.id
          limit $4`,
        [filter.employeeId ?? null, filter.from ?? null, filter.to ?? null, AUDIT_LOG_LIMIT],
      );
      return rows.map(auditViewOf);
    },

    /** One employee's full, non-deleted history (US-05, BR-04) — no default date cap. */
    async getEmployeeAuditHistory(userId, filter = {}) {
      const [user] = await sql.query<UserRow & { manager_name: string | null }>(
        `select u.id, u.name, u.email, u.role::text, u.manager_id, m.name manager_name
           from users u left join users m on m.id = u.manager_id
          where u.id = $1`,
        [userId],
      );
      if (!user) return null;

      const requests = await sql.query<{
        id: string;
        type_name: LeaveTypeName;
        start_date: string;
        end_date: string;
        days: number; // TASK-038: stored at submission
        reason: string;
        status: RequestStatus;
        created_at: unknown;
        decided_at: unknown;
        decided_by: string | null;
        decided_by_name: string | null;
        decision_reason: string | null;
        awaiting: string | null;
      }>(
        `select r.id, t.name type_name, r.start_date::text, r.end_date::text, r.days, r.reason,
                r.status::text, r.created_at, r.decided_at, r.decided_by,
                d.name decided_by_name, r.decision_reason,
                case when r.status = 'pending' then public.approver_label(r.user_id) end awaiting
           from leave_requests r
           join leave_types t on t.id = r.leave_type_id
           left join users d on d.id = r.decided_by
          where r.user_id = $1 and not r.is_deleted
            and ($2::date is null or public.pht_date(r.created_at) >= $2::date)
            and ($3::date is null or public.pht_date(r.created_at) <= $3::date)
          order by r.created_at desc, r.id`,
        [userId, filter.from ?? null, filter.to ?? null],
      );

      const events = requests.length
        ? await sql.query<{
            leave_request_id: string;
            action: AuditAction;
            actor_id: string;
            actor_name: string;
            occurred_at: unknown;
          }>(
            `select a.leave_request_id, a.action::text, a.actor_id, act.name actor_name, a.occurred_at
               from audit_log a join users act on act.id = a.actor_id
              where a.leave_request_id = any($1::uuid[])
              order by a.occurred_at, a.id`,
            [requests.map((r) => r.id)],
          )
        : [];

      return {
        employee: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          managerName: user.manager_name,
        },
        requests: requests.map((r) => ({
          ...toRequestView(
            {
              id: r.id,
              startDate: r.start_date,
              endDate: r.end_date,
              days: r.days,
              reason: r.reason,
              status: r.status,
              createdAt: toIso(r.created_at),
              decidedAt: r.decided_at == null ? null : toIso(r.decided_at),
            },
            r.type_name,
            r.decided_by_name,
            r.awaiting,
          ),
          decidedBy:
            r.decided_by && r.decided_by_name
              ? { id: r.decided_by, name: r.decided_by_name }
              : null,
          decisionReason: r.decision_reason,
          events: events
            .filter((e) => e.leave_request_id === r.id)
            .map((e) => ({
              action: e.action,
              actorId: e.actor_id,
              actorName: e.actor_name,
              occurredAt: toIso(e.occurred_at),
            })),
        })),
      };
    },

    // TASK-039: one row per (user, type) with a live version; current rate via policy_rates_at.
    async listPolicies(now = new Date()) {
      const rows = await sql.query<PolicyRow>(
        `with pairs as (
           select distinct v.user_id, v.leave_type_id
             from leave_policy_versions v where v.withdrawn_at is null
         )
         select ${POLICY_COLUMNS}
           from pairs ${POLICY_JOINS}`,
        [currentPeriod(now)],
      );
      // Sorted in TS with the same comparator as the mock (locale-aware, parity-tested).
      return rows
        .map(policyViewOf)
        .sort(
          (a, b) => a.userName.localeCompare(b.userName) || a.leaveType.localeCompare(b.leaveType),
        );
    },

    // TASK-073 (HR only, like listPolicies): the anchor is the pair's first live version.
    async listPoliciesTable(request, now = new Date()) {
      const page = await numbered<PolicyRow, SortOf<"policies">>(sql, request, {
        select: POLICY_COLUMNS,
        from: `(select v.user_id, v.leave_type_id, min(v.created_at) created_at
                  from leave_policy_versions v where v.withdrawn_at is null
                 group by v.user_id, v.leave_type_id) pairs ${POLICY_JOINS}`,
        where: `$1::date is not null`,
        params: [currentPeriod(now)],
        ts: "pairs.created_at",
        id: "pairs.user_id, pairs.leave_type_id",
        sorts: {
          employee: "lower(u.name)",
          role: "u.role::text",
          type: "t.name",
          rate: "cur.accrual_per_month",
        },
        tie: { employee: "t.name", role: "lower(u.name)", type: "lower(u.name)" },
      });
      return { ...page, items: page.items.map(policyViewOf) };
    },

    // TASK-039 (HR only): the history of one (user, type), newest effective month first.
    async listPolicyVersions(userId, leaveTypeId) {
      const rows = await sql.query<{
        id: string;
        accrual_per_month: unknown;
        effective_from: string;
        created_by_name: string | null;
        created_at: unknown;
        withdrawn_at: unknown;
        withdrawn_by_name: string | null;
      }>(
        `select v.id, v.accrual_per_month, v.effective_from::text, c.name created_by_name,
                v.created_at, v.withdrawn_at, w.name withdrawn_by_name
           from leave_policy_versions v
           left join users c on c.id = v.created_by
           left join users w on w.id = v.withdrawn_by
          where v.user_id = $1 and v.leave_type_id = $2
          order by v.effective_from desc, v.created_at desc, v.id`,
        [userId, leaveTypeId],
      );
      return rows.map((r) => ({
        id: r.id,
        accrualPerMonth: toNumber(r.accrual_per_month),
        effectiveFrom: r.effective_from,
        createdByName: r.created_by_name,
        createdAt: toIso(r.created_at),
        withdrawnAt: r.withdrawn_at === null ? null : toIso(r.withdrawn_at),
        withdrawnByName: r.withdrawn_by_name,
      }));
    },

    // TASK-038 Phase B — work requests (scoped in SQL) and payroll records.
    async listMyWorkRequests(userId) {
      return listWorkRequests(`w.user_id = $1`, [userId]);
    },
    async listTeamWorkRequests(approverId, opts) {
      return listWorkRequests(
        `public.can_decide($1, w.user_id)${opts?.status === "pending" ? ` and w.status = 'pending'` : ""}`,
        [approverId],
      );
    },
    async listAllWorkRequests() {
      return listWorkRequests(`true`, []);
    },
    async listMyWorkRequestsTable(userId, request) {
      return workRequestsTable(`w.user_id = $1`, [userId], request);
    },
    async listTeamWorkRequestsTable(approverId, request) {
      return workRequestsTable(
        `public.can_decide($1, w.user_id) and w.status = 'pending'`,
        [approverId],
        request,
      );
    },
    async listAllWorkRequestsTable(request) {
      return workRequestsTable(`true`, [], request);
    },
    async listWorkRequestEvents(workRequestId) {
      const rows = await sql.query<{
        id: string;
        work_request_id: string;
        action: WorkRequestEventView["action"];
        actor_id: string | null;
        actor_name: string | null;
        details: Record<string, unknown>;
        reason: string | null;
        occurred_at: unknown;
      }>(
        `select e.id, e.work_request_id, e.action, e.actor_id, a.name actor_name, e.details,
                e.reason, e.occurred_at
           from work_request_events e left join users a on a.id = e.actor_id
          where e.work_request_id = $1
          order by e.occurred_at, e.id`,
        [workRequestId],
      );
      return rows.map((e) => ({
        id: e.id,
        workRequestId: e.work_request_id,
        action: e.action,
        actorId: e.actor_id,
        actorName: e.actor_name,
        details: e.details ?? {},
        reason: e.reason,
        occurredAt: toIso(e.occurred_at),
      }));
    },
    async listPayrollRecords() {
      const rows = await sql.query<PayrollViewRow>(
        `select ${PAYROLL_VIEW_COLUMNS} from ${PAYROLL_FROM}
          order by p.created_at desc, p.id`,
      );
      return rows.map(payrollViewOf);
    },

    async listPayrollRecordsTable(request) {
      const page = await numbered<PayrollViewRow, SortOf<"payroll">>(sql, request, {
        select: PAYROLL_VIEW_COLUMNS,
        from: PAYROLL_FROM,
        where: "true",
        params: [],
        ts: "p.created_at",
        id: "p.id",
        sorts: {
          created: "p.created_at",
          employee: "lower(u.name)",
          worked: "p.work_date",
          status: "p.status::text",
        },
      });
      return { ...page, items: page.items.map(payrollViewOf) };
    },

    // TASK-038: the holiday calendar with who added / removed each entry.
    async listHolidays() {
      const rows = await sql.query<HolidayRow>(
        `select ${HOLIDAY_COLUMNS} from ${HOLIDAY_FROM}
          order by h.holiday_date, h.created_at, h.id`,
      );
      return rows.map(holidayViewOf);
    },

    // TASK-073: removed holidays stay listed, as above.
    async listHolidaysTable(request) {
      const page = await numbered<HolidayRow, SortOf<"holidays">>(sql, request, {
        select: HOLIDAY_COLUMNS,
        from: HOLIDAY_FROM,
        where: "true",
        params: [],
        ts: "h.created_at",
        id: "h.id",
        sorts: {
          date: "h.holiday_date",
          name: "lower(h.name)",
          kind: "h.kind::text",
          added: "h.created_at",
        },
        tie: { date: "h.created_at", kind: "h.holiday_date" },
      });
      return { ...page, items: page.items.map(holidayViewOf) };
    },

    async getPolicyCalendar(now = new Date()) {
      const period = currentPeriod(now);
      const [row] = await sql.query<{ accrued: boolean }>(
        `select exists (select 1 from accrual_runs where period >= $1::date) accrued`,
        [period],
      );
      return { currentPeriod: period, currentMonthAccrued: row?.accrued ?? false };
    },

    // TASK-032 (AC1): the queue is filtered in SQL — tracked types, balance < 0, no open resolution.
    async listResolutionQueue() {
      const rows = await sql.query<QueueRow>(
        `select ${QUEUE_COLUMNS} from ${QUEUE_FROM}
          where ${QUEUE_WHERE}
          order by b.balance, u.name`,
        [currentPeriod(new Date())],
      );
      return rows.map(queueRowOf);
    },

    async listResolutionQueueTable(request) {
      const page = await numbered<QueueRow, SortOf<"resolutionQueue">>(sql, request, {
        select: QUEUE_COLUMNS,
        from: QUEUE_FROM,
        where: QUEUE_WHERE,
        params: [currentPeriod(new Date())],
        ts: "'epoch'::timestamptz", // computed from current balances: nothing is "newer"
        id: "b.user_id, b.leave_type_id",
        sorts: {
          deficit: "-b.balance",
          employee: "lower(u.name)",
          type: "t.name",
          accrual: "coalesce(p.accrual_per_month, 0)",
        },
        tie: { deficit: "lower(u.name)", type: "lower(u.name)", accrual: "lower(u.name)" },
      });
      return { ...page, items: page.items.map(queueRowOf) };
    },

    async listResolutionsTable(group, request) {
      const page = await numbered<ResolutionViewRow, SortOf<"resolutions">>(sql, request, {
        select: RESOLUTION_VIEW_COLUMNS,
        from: RESOLUTION_VIEW_FROM,
        where: `r.status = any(string_to_array($1::text, ','))`,
        params: [RESOLUTION_GROUP_STATUSES[group].join(",")],
        ts: "r.proposed_at",
        id: "r.id",
        sorts: {
          proposed: "r.proposed_at",
          employee: "lower(u.name)",
          type: "t.name",
          status: "r.status::text",
          respond: "r.respond_by",
        },
      });
      return { ...page, items: page.items.map(toResolutionView) };
    },

    async listResolutions(group) {
      const rows = await sql.query<ResolutionViewRow>(
        `${RESOLUTION_VIEW_SQL} where r.status = any($1::text[]) order by r.proposed_at desc, r.id`,
        [RESOLUTION_GROUP_STATUSES[group]],
      );
      return rows.map(toResolutionView);
    },

    // TASK-033: the employee's own latest resolution (open, or closed in the last 30 days).
    async getMyResolution(userId) {
      const [row] = await sql.query<ResolutionViewRow>(
        `${RESOLUTION_VIEW_SQL}
          where r.user_id = $1 and r.status <> 'superseded'
            and (r.status in ('proposed', 'declined') or r.closed_at > now() - interval '30 days')
          order by r.proposed_at desc, r.id limit 1`,
        [userId],
      );
      return row ? toResolutionView(row) : null;
    },

    // TASK-036 (US-12 AC3): own rows only — scoped in SQL by the resolution's user.
    async getMyRecoverySchedule(userId) {
      const rows = await sql.query<{
        resolution_id: string;
        type_name: LeaveTypeName;
        period: string;
        amount: unknown;
        applied_at: unknown;
      }>(
        `select rc.resolution_id, t.name type_name, rc.period::text period, rc.amount,
                rc.applied_at
           from balance_recoveries rc
           join balance_resolutions r on r.id = rc.resolution_id
           join leave_types t on t.id = r.leave_type_id
          where r.user_id = $1 and r.status in ('accepted', 'finalized')
          order by rc.period, rc.resolution_id`,
        [userId],
      );
      return rows.map((r) => ({
        resolutionId: r.resolution_id,
        leaveType: r.type_name,
        period: r.period,
        amount: toNumber(r.amount),
        appliedAt: r.applied_at === null ? null : toIso(r.applied_at),
      }));
    },

    // TASK-036: own approved requests whose approval ledger row went below zero.
    async listOverdrawnRequestIds(userId) {
      const rows = await sql.query<{ id: string }>(
        `select lr.id
           from balance_ledger l
           join leave_requests lr on lr.id = l.leave_request_id
          where l.user_id = $1 and l.source = 'approval' and l.balance_after < 0
            and lr.user_id = $1 and lr.status = 'approved' and not lr.is_deleted
          order by lr.id`,
        [userId],
      );
      return rows.map((r) => r.id);
    },

    // TASK-036 (AC2): HR audit — every resolution event, same filters and cap as listAudit.
    async listResolutionEvents(filter) {
      const rows = await sql.query<ResolutionEventRow>(
        `select e.id, e.resolution_id, u.name employee_name, t.name type_name, e.action,
                act.name actor_name, e.balance_before, e.balance_after, e.details, e.reason,
                e.occurred_at
           from balance_resolution_events e
           join balance_resolutions r on r.id = e.resolution_id
           join users u on u.id = r.user_id
           join leave_types t on t.id = r.leave_type_id
           left join users act on act.id = e.actor_id
          where ($1::uuid is null or r.user_id = $1::uuid)
            and ($2::date is null or public.pht_date(e.occurred_at) >= $2::date)
            and ($3::date is null or public.pht_date(e.occurred_at) <= $3::date)
          order by e.occurred_at desc, e.id
          limit $4`,
        [filter.employeeId ?? null, filter.from ?? null, filter.to ?? null, AUDIT_LOG_LIMIT],
      );
      return rows.map(resolutionEventOf);
    },

    // ── TASK-072: numbered pages. Each list's FROM / WHERE is written once and shared by its
    // rows, total and newer-records statements. ORDER BY comes only from the maps below. ──
    async listMyRequestsTable(userId, filter, request) {
      const page = await numbered<RequestRow, SortOf<"mine">>(sql, request, {
        select: `r.id, t.name type_name, r.start_date::text, r.end_date::text, r.days, r.reason,
                 r.status::text, r.created_at, r.decided_at, d.name decided_by_name,
                 case when r.status = 'pending' then public.approver_label(r.user_id) end awaiting`,
        from: `leave_requests r
               join leave_types t on t.id = r.leave_type_id
               left join users d on d.id = r.decided_by`,
        where: `r.user_id = $1 and not r.is_deleted
                and ($2::text is null or r.status::text = $2::text)
                and ($3::uuid is null or r.leave_type_id = $3::uuid)
                and ($4::date is null or r.end_date >= $4::date)
                and ($5::date is null or r.start_date <= $5::date)`,
        params: [
          userId,
          filter.status ?? null,
          filter.leaveTypeId ?? null,
          filter.from ?? null,
          filter.to ?? null,
        ],
        ts: "r.created_at",
        id: "r.id",
        sorts: {
          created: "r.created_at",
          type: "t.name",
          start: "r.start_date",
          days: "r.days",
          status: "r.status::text",
        },
      });
      return { ...page, items: page.items.map(requestViewOf) };
    },

    async listTeamRequestsTable(approverId, filter, request) {
      const page = await numbered<TeamRow, SortOf<"queue">>(sql, request, {
        select: `r.id, r.user_id, r.leave_type_id, t.name type_name, t.tracks_balance,
                 r.start_date::text, r.end_date::text, r.days, r.reason, r.status::text,
                 r.created_at, r.decided_at, d.name decided_by_name,
                 u.name employee_name, u.email employee_email,
                 case when r.status = 'pending' then public.approver_label(r.user_id) end awaiting`,
        from: `leave_requests r
               join users u on u.id = r.user_id
               join leave_types t on t.id = r.leave_type_id
               left join users d on d.id = r.decided_by`,
        where: `public.can_decide($1, r.user_id) and not r.is_deleted and r.status = 'pending'
                and ($2::uuid is null or r.user_id = $2::uuid)
                and ($3::uuid is null or r.leave_type_id = $3::uuid)
                and ($4::date is null or r.end_date >= $4::date)
                and ($5::date is null or r.start_date <= $5::date)`,
        params: [
          approverId,
          filter.employeeId ?? null,
          filter.leaveTypeId ?? null,
          filter.from ?? null,
          filter.to ?? null,
        ],
        ts: "r.created_at",
        id: "r.id",
        sorts: {
          created: "r.created_at",
          employee: "lower(u.name)",
          type: "t.name",
          start: "r.start_date",
        },
      });
      const view = await queueViewer(approverId, page.items);
      return { ...page, items: page.items.map(view) };
    },

    async listAuditTable(filter, request) {
      const page = await numbered<AuditRow, SortOf<"audit">>(sql, request, {
        select: `a.id, r.id request_id, e.name employee_name, t.name type_name,
                 r.start_date::text, r.end_date::text, r.days, a.action::text, act.name actor_name,
                 a.occurred_at, r.decided_at is not null request_decided`,
        from: `audit_log a
               join leave_requests r on r.id = a.leave_request_id
               join users e on e.id = r.user_id
               join leave_types t on t.id = r.leave_type_id
               join users act on act.id = a.actor_id`,
        where: `not r.is_deleted
                and ($1::uuid is null or r.user_id = $1::uuid)
                and ($2::date is null or public.pht_date(a.occurred_at) >= $2::date)
                and ($3::date is null or public.pht_date(a.occurred_at) <= $3::date)
                and ($4::uuid is null or r.leave_type_id = $4::uuid)
                and ($5::text is null or a.action::text = $5::text)`,
        params: [
          filter.employeeId ?? null,
          filter.from ?? null,
          filter.to ?? null,
          filter.leaveTypeId ?? null,
          filter.action ?? null,
        ],
        ts: "a.occurred_at",
        id: "a.id",
        sorts: {
          when: "a.occurred_at",
          action: "a.action::text",
          employee: "lower(e.name)",
          type: "t.name",
          by: "lower(act.name)",
        },
      });
      return { ...page, items: page.items.map(auditViewOf) };
    },

    async listResolutionEventsTable(filter, request) {
      const page = await numbered<ResolutionEventRow, SortOf<"res">>(sql, request, {
        select: `e.id, e.resolution_id, u.name employee_name, t.name type_name, e.action,
                 act.name actor_name, e.balance_before, e.balance_after, e.details, e.reason,
                 e.occurred_at`,
        from: `balance_resolution_events e
               join balance_resolutions r on r.id = e.resolution_id
               join users u on u.id = r.user_id
               join leave_types t on t.id = r.leave_type_id
               left join users act on act.id = e.actor_id`,
        where: `($1::uuid is null or r.user_id = $1::uuid)
                and ($2::date is null or public.pht_date(e.occurred_at) >= $2::date)
                and ($3::date is null or public.pht_date(e.occurred_at) <= $3::date)
                and ($4::uuid is null or r.leave_type_id = $4::uuid)`,
        params: [
          filter.employeeId ?? null,
          filter.from ?? null,
          filter.to ?? null,
          filter.leaveTypeId ?? null,
        ],
        ts: "e.occurred_at",
        id: "e.id",
        sorts: {
          when: "e.occurred_at",
          action: "e.action",
          employee: "lower(u.name)",
          by: "lower(act.name)",
        },
      });
      return { ...page, items: page.items.map(resolutionEventOf) };
    },

    // ── TASK-050: paged, filtered lists ─────────────────────────────────────
    async listMyRequestsPage(userId, filter, { limit, after }) {
      const size = clampPageSize(limit);
      const rows = await sql.query<RequestRow & { cursor_ts: string }>(
        `select r.id, t.name type_name, r.start_date::text, r.end_date::text, r.days, r.reason,
                r.status::text, r.created_at, r.decided_at, d.name decided_by_name,
                case when r.status = 'pending' then public.approver_label(r.user_id) end awaiting,
                ${cursorTs("r.created_at")} cursor_ts
           from leave_requests r
           join leave_types t on t.id = r.leave_type_id
           left join users d on d.id = r.decided_by
          where r.user_id = $1 and not r.is_deleted
            and ($2::text is null or r.status::text = $2::text)
            and ($3::uuid is null or r.leave_type_id = $3::uuid)
            and ($4::date is null or r.end_date >= $4::date)
            and ($5::date is null or r.start_date <= $5::date)
            and ${afterCursor("r.created_at", "r.id", 6, 7)}
          order by r.created_at desc, r.id
          limit $8`,
        [
          userId,
          filter.status ?? null,
          filter.leaveTypeId ?? null,
          filter.from ?? null,
          filter.to ?? null,
          after?.t ?? null,
          after?.i ?? null,
          size + 1,
        ],
      );
      return toPage(rows, {
        size,
        kind: "mine",
        filters: filterRecord(filter),
        position: (r) => ({ t: r.cursor_ts, i: r.id }),
        item: requestViewOf,
      });
    },

    // The pending queue only. Every statement filters on public.can_decide($1, …) first.
    async listTeamRequestsPage(approverId, filter, { limit, after }) {
      const size = clampPageSize(limit);
      const rows = await sql.query<TeamRow & { cursor_ts: string }>(
        `select r.id, r.user_id, r.leave_type_id, t.name type_name, t.tracks_balance,
                r.start_date::text, r.end_date::text, r.days, r.reason, r.status::text,
                r.created_at, r.decided_at, d.name decided_by_name,
                u.name employee_name, u.email employee_email,
                case when r.status = 'pending' then public.approver_label(r.user_id) end awaiting,
                ${cursorTs("r.created_at")} cursor_ts
           from leave_requests r
           join users u on u.id = r.user_id
           join leave_types t on t.id = r.leave_type_id
           left join users d on d.id = r.decided_by
          where public.can_decide($1, r.user_id) and not r.is_deleted and r.status = 'pending'
            and ($2::uuid is null or r.user_id = $2::uuid)
            and ($3::uuid is null or r.leave_type_id = $3::uuid)
            and ($4::date is null or r.end_date >= $4::date)
            and ($5::date is null or r.start_date <= $5::date)
            and ${afterCursor("r.created_at", "r.id", 6, 7)}
          order by r.created_at desc, r.id
          limit $8`,
        [
          approverId,
          filter.employeeId ?? null,
          filter.leaveTypeId ?? null,
          filter.from ?? null,
          filter.to ?? null,
          after?.t ?? null,
          after?.i ?? null,
          size + 1,
        ],
      );
      const view = await queueViewer(approverId, rows.slice(0, size));
      return toPage(rows, {
        size,
        kind: "queue",
        filters: filterRecord(filter),
        position: (r) => ({ t: r.cursor_ts, i: r.id }),
        item: view,
      });
    },

    async listDecidablePeople(approverId) {
      return sql.query<{ id: string; name: string }>(
        `select u.id, u.name from users u
          where public.can_decide($1, u.id)
          order by lower(u.name), u.id`,
        [approverId],
      );
    },

    async listAuditPage(filter, { limit, after }) {
      const size = clampPageSize(limit);
      const rows = await sql.query<AuditRow & { cursor_ts: string }>(
        `select a.id, r.id request_id, e.name employee_name, t.name type_name,
                r.start_date::text, r.end_date::text, r.days, a.action::text, act.name actor_name,
                a.occurred_at, r.decided_at is not null request_decided,
                ${cursorTs("a.occurred_at")} cursor_ts
           from audit_log a
           join leave_requests r on r.id = a.leave_request_id
           join users e on e.id = r.user_id
           join leave_types t on t.id = r.leave_type_id
           join users act on act.id = a.actor_id
          where not r.is_deleted
            and ($1::uuid is null or r.user_id = $1::uuid)
            and ($2::date is null or public.pht_date(a.occurred_at) >= $2::date)
            and ($3::date is null or public.pht_date(a.occurred_at) <= $3::date)
            and ($4::uuid is null or r.leave_type_id = $4::uuid)
            and ($5::text is null or a.action::text = $5::text)
            and ${afterCursor("a.occurred_at", "a.id", 6, 7)}
          order by a.occurred_at desc, a.id
          limit $8`,
        [
          filter.employeeId ?? null,
          filter.from ?? null,
          filter.to ?? null,
          filter.leaveTypeId ?? null,
          filter.action ?? null,
          after?.t ?? null,
          after?.i ?? null,
          size + 1,
        ],
      );
      return toPage(rows, {
        size,
        kind: "audit",
        filters: filterRecord(filter),
        position: (r) => ({ t: r.cursor_ts, i: r.id }),
        item: auditViewOf,
      });
    },

    async listResolutionEventsPage(filter, { limit, after }) {
      const size = clampPageSize(limit);
      const rows = await sql.query<ResolutionEventRow & { cursor_ts: string }>(
        `select e.id, e.resolution_id, u.name employee_name, t.name type_name, e.action,
                act.name actor_name, e.balance_before, e.balance_after, e.details, e.reason,
                e.occurred_at, ${cursorTs("e.occurred_at")} cursor_ts
           from balance_resolution_events e
           join balance_resolutions r on r.id = e.resolution_id
           join users u on u.id = r.user_id
           join leave_types t on t.id = r.leave_type_id
           left join users act on act.id = e.actor_id
          where ($1::uuid is null or r.user_id = $1::uuid)
            and ($2::date is null or public.pht_date(e.occurred_at) >= $2::date)
            and ($3::date is null or public.pht_date(e.occurred_at) <= $3::date)
            and ($4::uuid is null or r.leave_type_id = $4::uuid)
            and ${afterCursor("e.occurred_at", "e.id", 5, 6)}
          order by e.occurred_at desc, e.id
          limit $7`,
        [
          filter.employeeId ?? null,
          filter.from ?? null,
          filter.to ?? null,
          filter.leaveTypeId ?? null,
          after?.t ?? null,
          after?.i ?? null,
          size + 1,
        ],
      );
      return toPage(rows, {
        size,
        kind: "res",
        filters: filterRecord(filter),
        position: (r) => ({ t: r.cursor_ts, i: r.id }),
        item: resolutionEventOf,
      });
    },

    // TASK-030: every statement is scoped to the recipient in SQL (AC3).
    async listNotifications(recipientId, opts) {
      const rows = await sql.query<NotificationRow>(
        `select ${NOTIFICATION_COLUMNS}
           from notifications
          where recipient_id = $1
          order by created_at desc, id desc
          limit $2`,
        [recipientId, Math.min(Math.max(opts?.limit ?? 50, 1), 200)],
      );
      return rows.map(notificationOf);
    },

    async listNotificationsTable(recipientId, request) {
      const page = await numbered<NotificationRow, SortOf<"notifications">>(sql, request, {
        select: NOTIFICATION_COLUMNS,
        from: "notifications",
        where: "recipient_id = $1",
        params: [recipientId],
        ts: "created_at",
        id: "id desc",
        sorts: { created: "created_at" },
      });
      return { ...page, items: page.items.map(notificationOf) };
    },

    async countUnreadNotifications(recipientId) {
      const [row] = await sql.query<{ n: number }>(
        `select count(*)::int n from notifications where recipient_id = $1 and read_at is null`,
        [recipientId],
      );
      return row?.n ?? 0;
    },

    async countPendingApprovals(approverId) {
      const [row] = await sql.query<{ leave: number; work: number }>(
        `select
           (select count(*)::int from leave_requests r
             where r.status = 'pending' and not r.is_deleted
               and public.can_decide($1, r.user_id)) leave,
           (select count(*)::int from work_requests w
             where w.status = 'pending' and public.can_decide($1, w.user_id)) work`,
        [approverId],
      );
      return { leave: row?.leave ?? 0, work: row?.work ?? 0 };
    },

    async getOrgStats(now = new Date()) {
      const [monthStart, nextMonth] = phtMonthBounds(now);
      const [row] = await sql.query<{ pending: number; approved: number; with_policy: number }>(
        `select
           (select count(*)::int from leave_requests where status = 'pending' and not is_deleted) pending,
           (select count(*)::int from leave_requests
             where status = 'approved' and not is_deleted
               and decided_at >= $1::timestamptz and decided_at < $2::timestamptz) approved,
           (select count(distinct user_id)::int from public.policy_rates_at($3::date)) with_policy`,
        [monthStart, nextMonth, currentPeriod(now)],
      );
      return {
        pendingCount: row?.pending ?? 0,
        approvedThisMonth: row?.approved ?? 0,
        employeeCount: row?.with_policy ?? 0,
      };
    },
  };
}
