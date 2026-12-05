import { availableForRequest, buildBalanceSummaries } from "@/lib/data/balance";
import { utcMonthBounds, withinUtcDays } from "@/lib/data/dates";
import { mockDb } from "@/lib/data/mock/store";
import type { LeaveRepository } from "@/lib/data/repositories";
import {
  AUDIT_LOG_LIMIT,
  type LeaveRequest,
  type LeaveRequestView,
  type AuditLogEntry,
  type LeaveType,
  type TeamRequestView,
  type User,
} from "@/lib/data/types";
import { toRequestView } from "@/lib/data/views";
import { toCursorTimestamp } from "@/lib/pagination/cursor";
import { clampPageSize, filterRecord, keysetSlice, toPage } from "@/lib/pagination/page";
import { pageBounds, type TablePage, type TableRequest } from "@/lib/pagination/offset";
import { approverLabel, canDecide, hasApprover } from "@/lib/leave-requests/approver";
import {
  OPEN_RESOLUTION_STATUSES,
  RESOLUTION_GROUP_STATUSES,
  type ResolutionEventAction,
} from "@/lib/resolutions/types";
import { toMemoryResolutionView, toResolutionEventView } from "@/lib/resolutions/views";

import { currentPeriod } from "@/lib/accrual/periods";
import { ratesAt } from "@/lib/policies/rates";
import type { WorkRequest, WorkRequestView } from "@/lib/work-requests/types";
import { hasKeepBothException, memoryCoveringLeave } from "@/lib/data/mock/conflicts";

// Same array instances as mockDb, so in-memory writes are visible to every read.
const { auditLog, leaveBalances, leavePolicyVersions, leaveRequests, leaveTypes, users } = mockDb;

/** TASK-039: the rates in effect this month (the shared resolver — never a raw version row). */
const ratesNow = (now = new Date()) => ratesAt(leavePolicyVersions, currentPeriod(now));

const byId = <T extends { id: string }>(rows: T[], id: string) => rows.find((r) => r.id === id);

function latestAccrualAt(): string | null {
  return mockDb.accrualRuns.reduce<string | null>(
    (max, r) => (max === null || r.ranAt > max ? r.ranAt : max),
    null,
  );
}
const active = () => leaveRequests.filter((r) => !r.isDeleted);

function typeOf(id: string): LeaveType {
  const t = byId(leaveTypes, id);
  if (!t) throw new Error(`Unknown leave type ${id}`);
  return t;
}

function userName(id: string | null): string | null {
  return id ? (byId(users, id)?.name ?? null) : null;
}

function toView(r: LeaveRequest): LeaveRequestView {
  // TASK-026: "Awaiting …" from the CURRENT org chart (mirrors SQL approver_label).
  return toRequestView(
    r,
    typeOf(r.leaveTypeId).name,
    userName(r.decidedBy),
    approverLabel(users, r.userId),
  );
}

const newestFirst = (a: { createdAt: string }, b: { createdAt: string }) =>
  b.createdAt.localeCompare(a.createdAt);

/** One queue row, shared by listTeamRequests and its paged form (mirrors teamViewOf in SQL). */
function teamViewOf(r: LeaveRequest, emp: User): TeamRequestView {
  return {
    ...toView(r),
    employee: { id: emp.id, name: emp.name, email: emp.email },
    balanceAvailable: availableForRequest({
      tracksBalance: typeOf(r.leaveTypeId).tracksBalance,
      confirmed: leaveBalances.find((b) => b.userId === r.userId && b.leaveTypeId === r.leaveTypeId)
        ?.balance,
      pendingRanges: active().filter((p) => p.userId === r.userId && p.status === "pending"),
      request: r,
    }),
  };
}

function auditViewOf({ entry, request }: { entry: AuditLogEntry; request: LeaveRequest }) {
  return {
    id: entry.id,
    requestId: request.id,
    employeeName: userName(request.userId) ?? "Unknown",
    leaveType: typeOf(request.leaveTypeId).name,
    startDate: request.startDate,
    endDate: request.endDate,
    days: request.days, // TASK-038: stored at submission
    action: entry.action,
    actorName: userName(entry.actorId) ?? "Unknown",
    occurredAt: entry.occurredAt,
    requestDecided: request.decidedAt !== null,
  };
}

function resolutionEventOf({
  e,
  r,
}: {
  e: (typeof mockDb.balanceResolutionEvents)[number];
  r: (typeof mockDb.balanceResolutions)[number];
}) {
  return toResolutionEventView({
    id: e.id,
    resolutionId: e.resolutionId,
    employeeName: userName(r.userId) ?? "Unknown",
    leaveType: typeOf(r.leaveTypeId).name,
    action: e.action as ResolutionEventAction,
    actorName: userName(e.actorId),
    balanceBefore: e.balanceBefore,
    balanceAfter: e.balanceAfter,
    details: e.details,
    reason: null,
    occurredAt: e.occurredAt,
  });
}

/** Audit rows with their (non-deleted) request, filtered like the SQL. */
function auditRows(filter: { employeeId?: string; from?: string; to?: string }) {
  const requests = new Map(leaveRequests.map((r) => [r.id, r]));
  return auditLog
    .map((entry) => ({ entry, request: requests.get(entry.leaveRequestId)! }))
    .filter(({ request }) => !request.isDeleted)
    .filter(({ request }) => !filter.employeeId || request.userId === filter.employeeId)
    .filter(({ entry }) => withinUtcDays(entry.occurredAt, filter.from, filter.to));
}

function resolutionRows(filter: { employeeId?: string; from?: string; to?: string }) {
  const resolutions = new Map(mockDb.balanceResolutions.map((r) => [r.id, r]));
  return mockDb.balanceResolutionEvents
    .map((e) => ({ e, r: resolutions.get(e.resolutionId)! }))
    .filter(({ r }) => !filter.employeeId || r.userId === filter.employeeId)
    .filter(({ e }) => withinUtcDays(e.occurredAt, filter.from, filter.to));
}

/** Leave-date overlap with from–to (either bound optional). */
const overlaps = (r: LeaveRequest, f: { from?: string; to?: string }) =>
  (!f.from || r.endDate >= f.from) && (!f.to || r.startDate <= f.to);

const requestPosition = (r: LeaveRequest) => ({ t: toCursorTimestamp(r.createdAt), i: r.id });

/** TASK-038 Phase B — work request read model (mirrors listWorkRequests in SQL). */
function workRequestViews(keep: (w: WorkRequest) => boolean): WorkRequestView[] {
  return mockDb.workRequests
    .filter(keep)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt) || a.id.localeCompare(b.id))
    .map((w) => {
      const p = mockDb.payrollRecords.find((x) => x.workRequestId === w.id);
      const cover = memoryCoveringLeave(w.userId, w.workDate);
      return {
        ...w,
        employeeName: userName(w.userId) ?? "Unknown",
        decidedByName: userName(w.decidedBy),
        coveringLeave: cover
          ? {
              leaveType: mockDb.leaveTypes.find((t) => t.id === cover.leaveTypeId)!.name,
              startDate: cover.startDate,
              endDate: cover.endDate,
              status: cover.status as "pending" | "approved",
            }
          : null,
        hasException: hasKeepBothException(w.userId, w.workDate),
        payroll: p
          ? {
              id: p.id,
              status: p.status,
              processedAt: p.processedAt,
              processedByName: userName(p.processedBy),
              payrollReference: p.payrollReference,
            }
          : null,
      };
    });
}

/** TASK-072: mirrors the SQL — anchored rows, sorted with an id tie-break, then one page. */
function numbered<R, S extends string>(
  rows: readonly R[],
  request: TableRequest<S>,
  position: (row: R) => { t: string; i: string },
  sorts: Record<S, (row: R) => string | number>,
): TablePage<R> {
  const anchor = request.anchor ?? toCursorTimestamp(new Date().toISOString());
  const kept = rows.filter((r) => position(r).t <= anchor);
  const { page, pages, offset } = pageBounds(request, kept.length);
  const value = sorts[request.sort];
  const sign = request.dir === "asc" ? 1 : -1;
  const sorted = [...kept].sort((a, b) => {
    const [x, y] = [value(a), value(b)];
    if (x !== y) return x < y ? -sign : sign;
    return position(a).i < position(b).i ? -1 : 1;
  });
  return {
    items: sorted.slice(offset, offset + request.size),
    total: kept.length,
    newer: rows.length - kept.length,
    page,
    pages,
    anchor,
  };
}

/** In-memory implementation of LeaveRepository over fixtures.ts. Read-only. */
export const mockRepository: LeaveRepository = {
  async getUserById(id) {
    return byId(users, id) ?? null;
  },

  async getUserByAuthUserId(authUserId) {
    const link = mockDb.authLinks.find((l) => l.authUserId === authUserId);
    return link ? (byId(users, link.userId) ?? null) : null;
  },

  async listUsers() {
    return [...users];
  },

  async canBeApproved(userId) {
    return hasApprover(users, userId);
  },

  async listLeaveTypes() {
    return [...leaveTypes];
  },

  async getBalances(userId) {
    return buildBalanceSummaries({
      leaveTypes,
      balances: leaveBalances.filter((b) => b.userId === userId),
      policies: ratesNow().filter((p) => p.userId === userId),
      pendingRanges: active().filter((r) => r.userId === userId && r.status === "pending"),
      // Latest accrual run (= Postgres max(accrual_runs.ran_at)) — not
      // balance.updatedAt, which approvals also bump (TASK-014).
      lastAccrualAt: latestAccrualAt(),
    });
  },

  async listMyRequests(userId) {
    return active()
      .filter((r) => r.userId === userId)
      .sort(newestFirst)
      .map(toView);
  },

  async listTeamRequests(approverId, opts) {
    // Mirrors the SQL: WHERE public.can_decide(:approverId, r.user_id) (TASK-026 — a manager's
    // reports; for an HR Admin also the managers who report to them and HR peers without one).
    const reports = new Map<string, User>(
      users.filter((u) => canDecide(users, approverId, u.id)).map((u) => [u.id, u]),
    );
    return active()
      .filter((r) => reports.has(r.userId))
      .filter((r) => !opts?.status || r.status === opts.status)
      .sort(newestFirst)
      .map((r) => teamViewOf(r, reports.get(r.userId)!));
  },

  async listAudit(filter) {
    return auditRows(filter)
      .sort(
        (a, b) =>
          b.entry.occurredAt.localeCompare(a.entry.occurredAt) ||
          a.entry.id.localeCompare(b.entry.id),
      )
      .slice(0, AUDIT_LOG_LIMIT)
      .map(auditViewOf);
  },

  // TASK-039 — mirrors the SQL: one row per (user, type) with a live version.
  async listPolicies(now = new Date()) {
    const period = currentPeriod(now);
    const live = leavePolicyVersions.filter((v) => v.withdrawnAt === null);
    const pairs = new Map(live.map((v) => [`${v.userId}:${v.leaveTypeId}`, v]));
    const current = ratesAt(live, period);
    return [...pairs.values()]
      .map((v) => {
        const user = byId(users, v.userId)!;
        const next = live
          .filter(
            (x) =>
              x.userId === v.userId && x.leaveTypeId === v.leaveTypeId && x.effectiveFrom > period,
          )
          .sort((a, b) => a.effectiveFrom.localeCompare(b.effectiveFrom))[0];
        const resolutionIds = new Set(
          mockDb.balanceResolutions
            .filter(
              (r) =>
                r.userId === v.userId &&
                r.leaveTypeId === v.leaveTypeId &&
                (r.status === "accepted" || r.status === "finalized"),
            )
            .map((r) => r.id),
        );
        return {
          id: `${v.userId}:${v.leaveTypeId}`,
          userId: user.id,
          userName: user.name,
          role: user.role,
          leaveTypeId: v.leaveTypeId,
          leaveType: typeOf(v.leaveTypeId).name,
          accrualPerMonth:
            current.find((c) => c.userId === v.userId && c.leaveTypeId === v.leaveTypeId)
              ?.accrualPerMonth ?? null,
          scheduled: next
            ? {
                versionId: next.id,
                accrualPerMonth: next.accrualPerMonth,
                effectiveFrom: next.effectiveFrom,
              }
            : null,
          upcomingRecoveries: mockDb.balanceRecoveries
            .filter((rc) => resolutionIds.has(rc.resolutionId) && rc.appliedAt === null)
            .sort(
              (a, b) =>
                a.period.localeCompare(b.period) || a.resolutionId.localeCompare(b.resolutionId),
            )
            .map((rc) => ({ period: rc.period, amount: rc.amount })),
        };
      })
      .sort(
        (a, b) => a.userName.localeCompare(b.userName) || a.leaveType.localeCompare(b.leaveType),
      );
  },

  async listPolicyVersions(userId, leaveTypeId) {
    return leavePolicyVersions
      .filter((v) => v.userId === userId && v.leaveTypeId === leaveTypeId)
      .sort(
        (a, b) =>
          b.effectiveFrom.localeCompare(a.effectiveFrom) ||
          b.createdAt.localeCompare(a.createdAt) ||
          a.id.localeCompare(b.id),
      )
      .map((v) => ({
        id: v.id,
        accrualPerMonth: v.accrualPerMonth,
        effectiveFrom: v.effectiveFrom,
        createdByName: userName(v.createdBy),
        createdAt: v.createdAt,
        withdrawnAt: v.withdrawnAt,
        withdrawnByName: userName(v.withdrawnBy),
      }));
  },

  // TASK-038 Phase B — mirrors the SQL scoping (own / can_decide / all), newest first.
  async listMyWorkRequests(userId) {
    return workRequestViews((w) => w.userId === userId);
  },
  async listTeamWorkRequests(approverId, opts) {
    return workRequestViews(
      (w) =>
        canDecide(users, approverId, w.userId) &&
        (opts?.status !== "pending" || w.status === "pending"),
    );
  },
  async listAllWorkRequests() {
    return workRequestViews(() => true);
  },
  async listWorkRequestEvents(workRequestId) {
    return (
      mockDb.workRequestEvents
        .filter((e) => e.workRequestId === workRequestId)
        // Stable sort: events in the same millisecond keep their write order (separate
        // transactions in Postgres always differ in occurred_at).
        .sort((a, b) => a.occurredAt.localeCompare(b.occurredAt))
        .map((e) => ({ ...e, actorName: userName(e.actorId) }))
    );
  },
  async listPayrollRecords() {
    return [...mockDb.payrollRecords]
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt) || a.id.localeCompare(b.id))
      .map((p) => ({
        ...p,
        employeeName: userName(p.userId) ?? "Unknown",
        processedByName: userName(p.processedBy),
      }));
  },

  async listHolidays() {
    return [...mockDb.holidays]
      .sort(
        (a, b) =>
          a.date.localeCompare(b.date) ||
          a.createdAt.localeCompare(b.createdAt) ||
          a.id.localeCompare(b.id),
      )
      .map((h) => ({
        ...h,
        createdByName: userName(h.createdBy),
        removedByName: userName(h.removedBy),
      }));
  },

  async getPolicyCalendar(now = new Date()) {
    const period = currentPeriod(now);
    return {
      currentPeriod: period,
      currentMonthAccrued: mockDb.accrualRuns.some((r) => r.period >= period),
    };
  },

  async getEmployeeAuditHistory(userId, filter = {}) {
    const user = byId(users, userId);
    if (!user) return null;
    const requests = active()
      .filter((r) => r.userId === userId && withinUtcDays(r.createdAt, filter.from, filter.to))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt) || a.id.localeCompare(b.id));
    return {
      employee: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        managerName: userName(user.managerId),
      },
      requests: requests.map((r) => ({
        ...toView(r),
        decidedBy: r.decidedBy
          ? { id: r.decidedBy, name: userName(r.decidedBy) ?? "Unknown" }
          : null,
        decisionReason: r.decisionReason,
        events: auditLog
          .filter((a) => a.leaveRequestId === r.id)
          .sort((a, b) => a.occurredAt.localeCompare(b.occurredAt) || a.id.localeCompare(b.id))
          .map((a) => ({
            action: a.action,
            actorId: a.actorId,
            actorName: userName(a.actorId) ?? "Unknown",
            occurredAt: a.occurredAt,
          })),
      })),
    };
  },

  // TASK-032: mirrors the SQL (tracked, balance < 0, no open resolution).
  async listResolutionQueue() {
    return (
      mockDb.leaveBalances
        // TASK-038 (D-6): CTO (non-accruing) balances are never resolved.
        .filter(
          (b) =>
            b.balance < 0 && typeOf(b.leaveTypeId).tracksBalance && typeOf(b.leaveTypeId).accrues,
        )
        .filter(
          (b) =>
            !mockDb.balanceResolutions.some(
              (r) =>
                r.userId === b.userId &&
                r.leaveTypeId === b.leaveTypeId &&
                (OPEN_RESOLUTION_STATUSES as readonly string[]).includes(r.status),
            ),
        )
        .map((b) => ({
          userId: b.userId,
          userName: userName(b.userId) ?? "Unknown",
          leaveTypeId: b.leaveTypeId,
          leaveType: typeOf(b.leaveTypeId).name,
          balance: b.balance,
          deficit: -b.balance,
          accrualPerMonth:
            ratesNow().find((p) => p.userId === b.userId && p.leaveTypeId === b.leaveTypeId)
              ?.accrualPerMonth ?? 0,
        }))
        .sort((a, b) => a.balance - b.balance || a.userName.localeCompare(b.userName))
    );
  },

  async listResolutions(group) {
    const wanted = RESOLUTION_GROUP_STATUSES[group] as string[];
    return mockDb.balanceResolutions
      .filter((r) => wanted.includes(r.status))
      .sort((a, b) => b.proposedAt.localeCompare(a.proposedAt) || a.id.localeCompare(b.id))
      .map((r) => toMemoryResolutionView(r));
  },

  async getMyResolution(userId) {
    const cutoff = Date.now() - 30 * 86_400_000;
    const mine = mockDb.balanceResolutions
      .filter(
        (r) =>
          r.userId === userId &&
          r.status !== "superseded" &&
          (r.status === "proposed" ||
            r.status === "declined" ||
            (r.closedAt !== null && Date.parse(r.closedAt) > cutoff)),
      )
      .sort((a, b) => b.proposedAt.localeCompare(a.proposedAt) || a.id.localeCompare(b.id));
    return mine[0] ? toMemoryResolutionView(mine[0]) : null;
  },

  // TASK-036 — mirrors the SQL: own resolutions only, accepted/finalized, by period.
  async getMyRecoverySchedule(userId) {
    const mine = new Map(
      mockDb.balanceResolutions
        .filter((r) => r.userId === userId && (r.status === "accepted" || r.status === "finalized"))
        .map((r) => [r.id, r]),
    );
    return mockDb.balanceRecoveries
      .filter((rc) => mine.has(rc.resolutionId))
      .sort(
        (a, b) => a.period.localeCompare(b.period) || a.resolutionId.localeCompare(b.resolutionId),
      )
      .map((rc) => ({
        resolutionId: rc.resolutionId,
        leaveType: typeOf(mine.get(rc.resolutionId)!.leaveTypeId).name,
        period: rc.period,
        amount: rc.amount,
        appliedAt: rc.appliedAt,
      }));
  },

  async listOverdrawnRequestIds(userId) {
    const requests = new Map(leaveRequests.map((r) => [r.id, r]));
    return mockDb.balanceLedger
      .filter((l) => l.userId === userId && l.source === "approval" && l.balanceAfter < 0)
      .map((l) => (l.leaveRequestId ? requests.get(l.leaveRequestId) : undefined))
      .filter(
        (r): r is LeaveRequest =>
          !!r && r.userId === userId && r.status === "approved" && !r.isDeleted,
      )
      .map((r) => r.id)
      .sort();
  },

  async listResolutionEvents(filter) {
    return resolutionRows(filter)
      .sort((a, b) => b.e.occurredAt.localeCompare(a.e.occurredAt) || a.e.id.localeCompare(b.e.id))
      .slice(0, AUDIT_LOG_LIMIT)
      .map(resolutionEventOf);
  },

  // ── TASK-072: numbered pages (same scope and filters as the SQL) ──────────────────────────
  async listMyRequestsTable(userId, filter, request) {
    const rows = active().filter(
      (r) =>
        r.userId === userId &&
        (!filter.status || r.status === filter.status) &&
        (!filter.leaveTypeId || r.leaveTypeId === filter.leaveTypeId) &&
        overlaps(r, filter),
    );
    const page = numbered(rows, request, requestPosition, {
      created: (r) => requestPosition(r).t,
      type: (r) => toView(r).leaveType,
      start: (r) => r.startDate,
      days: (r) => toView(r).days,
      status: (r) => r.status,
    });
    return { ...page, items: page.items.map(toView) };
  },

  async listTeamRequestsTable(approverId, filter, request) {
    const mine = new Map<string, User>(
      users.filter((u) => canDecide(users, approverId, u.id)).map((u) => [u.id, u]),
    );
    const rows = active().filter(
      (r) =>
        mine.has(r.userId) &&
        r.status === "pending" &&
        (!filter.employeeId || r.userId === filter.employeeId) &&
        (!filter.leaveTypeId || r.leaveTypeId === filter.leaveTypeId) &&
        overlaps(r, filter),
    );
    const page = numbered(rows, request, requestPosition, {
      created: (r) => requestPosition(r).t,
      employee: (r) => mine.get(r.userId)!.name.toLowerCase(),
      type: (r) => toView(r).leaveType,
      start: (r) => r.startDate,
    });
    return { ...page, items: page.items.map((r) => teamViewOf(r, mine.get(r.userId)!)) };
  },

  async listAuditTable(filter, request) {
    const rows = auditRows(filter).filter(
      ({ entry, request: r }) =>
        (!filter.leaveTypeId || r.leaveTypeId === filter.leaveTypeId) &&
        (!filter.action || entry.action === filter.action),
    );
    const position = ({ entry }: (typeof rows)[number]) => ({
      t: toCursorTimestamp(entry.occurredAt),
      i: entry.id,
    });
    const page = numbered(rows, request, position, {
      when: (row) => position(row).t,
      action: (row) => row.entry.action,
      employee: (row) => auditViewOf(row).employeeName.toLowerCase(),
      type: (row) => auditViewOf(row).leaveType,
      by: (row) => auditViewOf(row).actorName.toLowerCase(),
    });
    return { ...page, items: page.items.map(auditViewOf) };
  },

  async listResolutionEventsTable(filter, request) {
    const rows = resolutionRows(filter).filter(
      ({ r }) => !filter.leaveTypeId || r.leaveTypeId === filter.leaveTypeId,
    );
    const position = ({ e }: (typeof rows)[number]) => ({
      t: toCursorTimestamp(e.occurredAt),
      i: e.id,
    });
    const page = numbered(rows, request, position, {
      when: (row) => position(row).t,
      action: (row) => row.e.action,
      employee: (row) => resolutionEventOf(row).employeeName.toLowerCase(),
      // Postgres sorts a null actor ("System") last ascending, first descending.
      by: (row) => resolutionEventOf(row).actorName?.toLowerCase() ?? "\uffff",
    });
    return { ...page, items: page.items.map(resolutionEventOf) };
  },

  // ── TASK-050: paged, filtered lists (mirrors the SQL: same scope, filters and order) ───────
  async listMyRequestsPage(userId, filter, { limit, after }) {
    const size = clampPageSize(limit);
    const rows = active().filter(
      (r) =>
        r.userId === userId &&
        (!filter.status || r.status === filter.status) &&
        (!filter.leaveTypeId || r.leaveTypeId === filter.leaveTypeId) &&
        overlaps(r, filter),
    );
    return toPage(keysetSlice(rows, requestPosition, after, size), {
      size,
      kind: "mine",
      filters: filterRecord(filter),
      position: requestPosition,
      item: toView,
    });
  },

  async listTeamRequestsPage(approverId, filter, { limit, after }) {
    const size = clampPageSize(limit);
    const mine = new Map<string, User>(
      users.filter((u) => canDecide(users, approverId, u.id)).map((u) => [u.id, u]),
    );
    const rows = active().filter(
      (r) =>
        mine.has(r.userId) &&
        r.status === "pending" &&
        (!filter.employeeId || r.userId === filter.employeeId) &&
        (!filter.leaveTypeId || r.leaveTypeId === filter.leaveTypeId) &&
        overlaps(r, filter),
    );
    return toPage(keysetSlice(rows, requestPosition, after, size), {
      size,
      kind: "queue",
      filters: filterRecord(filter),
      position: requestPosition,
      item: (r) => teamViewOf(r, mine.get(r.userId)!),
    });
  },

  async listDecidablePeople(approverId) {
    return users
      .filter((u) => canDecide(users, approverId, u.id))
      .map((u) => ({ id: u.id, name: u.name }))
      .sort(
        (a, b) =>
          a.name.toLowerCase().localeCompare(b.name.toLowerCase()) || a.id.localeCompare(b.id),
      );
  },

  async listAuditPage(filter, { limit, after }) {
    const size = clampPageSize(limit);
    const rows = auditRows(filter).filter(
      ({ entry, request }) =>
        (!filter.leaveTypeId || request.leaveTypeId === filter.leaveTypeId) &&
        (!filter.action || entry.action === filter.action),
    );
    const position = ({ entry }: (typeof rows)[number]) => ({
      t: toCursorTimestamp(entry.occurredAt),
      i: entry.id,
    });
    return toPage(keysetSlice(rows, position, after, size), {
      size,
      kind: "audit",
      filters: filterRecord(filter),
      position,
      item: auditViewOf,
    });
  },

  async listResolutionEventsPage(filter, { limit, after }) {
    const size = clampPageSize(limit);
    const rows = resolutionRows(filter).filter(
      ({ r }) => !filter.leaveTypeId || r.leaveTypeId === filter.leaveTypeId,
    );
    const position = ({ e }: (typeof rows)[number]) => ({
      t: toCursorTimestamp(e.occurredAt),
      i: e.id,
    });
    return toPage(keysetSlice(rows, position, after, size), {
      size,
      kind: "res",
      filters: filterRecord(filter),
      position,
      item: resolutionEventOf,
    });
  },

  // TASK-030: only the recipient's own rows (mirrors WHERE recipient_id = $1).
  async listNotifications(recipientId, opts) {
    const limit = Math.min(Math.max(opts?.limit ?? 50, 1), 200);
    return mockDb.notifications
      .filter((n) => n.recipientId === recipientId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt) || b.id.localeCompare(a.id))
      .slice(0, limit)
      .map((n) => structuredClone(n));
  },

  async countUnreadNotifications(recipientId) {
    return mockDb.notifications.filter((n) => n.recipientId === recipientId && n.readAt === null)
      .length;
  },

  async getOrgStats(now = new Date()) {
    const [monthStart, nextMonth] = utcMonthBounds(now);
    const rows = active();
    return {
      pendingCount: rows.filter((r) => r.status === "pending").length,
      approvedThisMonth: rows.filter(
        (r) =>
          r.status === "approved" &&
          r.decidedAt !== null &&
          r.decidedAt >= monthStart &&
          r.decidedAt < nextMonth,
      ).length,
      // Matches the dashboard label "People with a leave policy".
      employeeCount: new Set(ratesNow(now).map((p) => p.userId)).size,
    };
  },
};
