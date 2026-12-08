import { daysBefore } from "@/lib/data/dates";
import { phtToday } from "@/lib/time";
import { hasKeepBothException, memoryWorkConflictFor } from "@/lib/data/mock/conflicts";
import { appendLedger, atomically, mockDb } from "@/lib/data/mock/store";
import { calendarDays } from "@/lib/format";
import { MAX_REQUEST_DAYS } from "@/lib/validation/leave-request";
import type { LeaveRequest } from "@/lib/data/types";
import { canDecide, hasApprover } from "@/lib/leave-requests/approver";
import {
  writeRequestCancelledMemory,
  writeRequestDecidedMemory,
  writeRequestSubmittedMemory,
} from "@/lib/notifications/memory";
import { addDays, sumDays } from "@/lib/data/decimal";
import {
  type CancelStore,
  type DecideStore,
  InsufficientBalanceError,
  type SubmitStore,
} from "@/lib/leave-requests/store";

/** TASK-040: HR's maximum request length (default 90) — mirrors the insert trigger. */
const memoryMaxRequestDays = () =>
  mockDb.appSettings.find((s) => s.key === "max_request_days")?.value ?? MAX_REQUEST_DAYS;

/** Pending/approved, not deleted, any type, overlapping [start, end] (inclusive) — as SQL `&&`. */
function overlaps(userId: string, startDate: string, endDate: string): boolean {
  return mockDb.leaveRequests.some(
    (r) =>
      r.userId === userId &&
      (r.status === "pending" || r.status === "approved") &&
      !r.isDeleted &&
      r.startDate <= endDate &&
      startDate <= r.endDate,
  );
}

/** An error shaped like a Postgres constraint violation (code + constraint name). */
function dbError(code: string, constraint: string): Error {
  return Object.assign(new Error(`${constraint} violated`), { code, constraint });
}

/**
 * SubmitStore over the in-memory mock DB — used when DATABASE_URL is unset so
 * local dev works end to end. Writes are visible to the mock repository's reads.
 * Per-process and non-durable by design.
 */
export const memorySubmitStore: SubmitStore = {
  async getLeaveType(id) {
    return mockDb.leaveTypes.find((t) => t.id === id) ?? null;
  },

  async getRequester(userId) {
    const user = mockDb.users.find((u) => u.id === userId);
    if (!user) return null;
    // TASK-026: the same rule as SQL can_decide / has_approver (approver.ts, parity-tested).
    const manager = user.managerId ? mockDb.users.find((u) => u.id === user.managerId) : undefined;
    const managerDecides = !!manager && canDecide(mockDb.users, manager.id, user.id);
    return {
      id: user.id,
      name: user.name,
      approver:
        manager && managerDecides
          ? { kind: "manager", id: manager.id, name: manager.name, email: manager.email }
          : hasApprover(mockDb.users, user.id)
            ? { kind: "hr" }
            : null,
    };
  },

  async getBalanceContext(userId, leaveTypeId) {
    const balance = mockDb.leaveBalances.find(
      (b) => b.userId === userId && b.leaveTypeId === leaveTypeId,
    );
    return {
      confirmed: balance?.balance ?? 0,
      pending: mockDb.leaveRequests
        .filter(
          (r) =>
            r.userId === userId &&
            r.leaveTypeId === leaveTypeId &&
            r.status === "pending" &&
            !r.isDeleted,
        )
        // TASK-084: only the PAID part of a pending request holds back the balance.
        .map((r) => ({ days: addDays(r.days, -r.unpaidDays) })),
    };
  },

  async hasOverlap(userId, startDate, endDate) {
    return overlaps(userId, startDate, endDate);
  },

  async getMaxRequestDays() {
    return memoryMaxRequestDays();
  },

  async findWorkConflict(userId, dates) {
    const wanted = new Set(dates);
    return (
      mockDb.workRequests
        .filter(
          (w) =>
            w.userId === userId &&
            (w.status === "pending" || w.status === "approved") &&
            wanted.has(w.workDate) &&
            !hasKeepBothException(userId, w.workDate),
        )
        .map((w) => w.workDate)
        .sort()[0] ?? null
    );
  },

  async getHolidayDates(startDate, endDate) {
    return mockDb.holidays
      .filter((h) => h.removedAt === null && h.date >= startDate && h.date <= endDate)
      .map((h) => h.date)
      .sort();
  },

  async insertRequestWithAudit(input) {
    // TASK-026 AC3: nothing is written when nobody may decide the request (mirrors SQL).
    if (!hasApprover(mockDb.users, input.userId)) return null;
    // TASK-027: the database's backstops, mirrored (same SQLSTATE + constraint name, so
    // lib/db/errors.ts toAppError maps them exactly like Postgres errors).
    // TASK-040: HR's maximum (default 90), checked for NEW requests — mirrors the trigger.
    if (calendarDays(input.startDate, input.endDate) > memoryMaxRequestDays()) {
      throw dbError("23514", "leave_requests_max_length");
    }
    const type = mockDb.leaveTypes.find((t) => t.id === input.leaveTypeId);
    if (input.startDate < daysBefore(phtToday(), type?.maxBackdateDays ?? 0)) {
      throw dbError("23514", "leave_requests_backdate_window");
    }
    if (overlaps(input.userId, input.startDate, input.endDate)) {
      throw dbError("23P01", "leave_requests_no_overlap");
    }
    let unpaidDays = 0;
    if (input.balanceRule) {
      // TASK-059 (M1) / TASK-084: mirrors the Postgres in-transaction check and split (no await
      // from here on).
      const confirmed =
        mockDb.leaveBalances.find(
          (b) => b.userId === input.userId && b.leaveTypeId === input.leaveTypeId,
        )?.balance ?? 0;
      const held = sumDays(
        mockDb.leaveRequests
          .filter(
            (r) =>
              r.userId === input.userId &&
              r.leaveTypeId === input.leaveTypeId &&
              r.status === "pending" &&
              !r.isDeleted,
          )
          .map((r) => addDays(r.days, -r.unpaidDays)),
      );
      const available = addDays(confirmed, -held);
      if (input.balanceRule === "floor" ? input.days > available : available <= 0) {
        throw new InsufficientBalanceError(available);
      }
      if (input.balanceRule === "split" && input.days > available) {
        unpaidDays = addDays(input.days, -available); // the excess is unpaid
      }
    }
    const now = new Date().toISOString();
    // TASK-060: mirrors the leave_requests_work_conflict trigger (same SQLSTATE + constraint).
    if (
      memoryWorkConflictFor({
        userId: input.userId,
        startDate: input.startDate,
        endDate: input.endDate,
        dayCountRule: input.dayCountRule,
        createdAt: now,
      })
    ) {
      throw dbError("23514", "leave_requests_work_conflict");
    }
    const { balanceRule: _rule, ...stored } = input;
    void _rule;
    const request: LeaveRequest = {
      id: crypto.randomUUID(),
      ...stored,
      unpaidDays,
      status: "pending",
      decidedBy: null,
      decidedAt: null,
      decisionReason: null,
      isDeleted: false,
      createdAt: now,
    };
    // One all-or-nothing section: the request, its audit row and its notifications (TASK-030).
    atomically(() => {
      mockDb.leaveRequests.push(request);
      mockDb.auditLog.push({
        id: crypto.randomUUID(),
        leaveRequestId: request.id,
        actorId: input.userId,
        action: "submitted",
        occurredAt: now,
      });
      writeRequestSubmittedMemory(request.id, now);
    });
    return request;
  },
};

/**
 * DecideStore over the in-memory mock DB — same rules and outcomes as the
 * Postgres store (parity-tested). Everything below runs synchronously after the
 * checks, so the update, decrement and audit row land together or not at all.
 */
export const memoryDecideStore: DecideStore = {
  async decideWithAudit({ requestId, actorId, decision, reason }) {
    const request = mockDb.leaveRequests.find((r) => r.id === requestId);
    if (!request || request.isDeleted) return { ok: false, reason: "not_found" };
    if (request.userId === actorId) return { ok: false, reason: "own_request" };
    const employee = mockDb.users.find((u) => u.id === request.userId);
    if (!employee || !canDecide(mockDb.users, actorId, employee.id)) {
      return { ok: false, reason: "not_report" };
    }
    if (request.status !== "pending") return { ok: false, reason: "already_decided" };
    // Mirrors the DB backstop (audit_log_one_decision_per_request).
    if (
      mockDb.auditLog.some(
        (a) =>
          a.leaveRequestId === requestId && (a.action === "approved" || a.action === "rejected"),
      )
    ) {
      throw new Error("duplicate decision for request (audit_log_one_decision_per_request)");
    }
    const leaveType = mockDb.leaveTypes.find((t) => t.id === request.leaveTypeId)!;
    const actor = mockDb.users.find((u) => u.id === actorId)!;
    const status = decision === "approve" ? "approved" : "rejected";
    const now = new Date().toISOString();
    const days = request.days; // TASK-038: stored at submission, never recounted

    // TASK-059 (M1): a non-accruing balance (CTO) has a floor — refuse before anything changes
    // (mirrors the guarded UPDATE + rollback in the Postgres store).
    // TASK-084: the same guard for every tracked type, over the PAID days only (the unpaid part,
    // fixed at submission, never leaves the balance).
    const paidDays = addDays(days, -request.unpaidDays);
    if (decision === "approve" && leaveType.tracksBalance && paidDays > 0) {
      const available =
        mockDb.leaveBalances.find(
          (b) => b.userId === request.userId && b.leaveTypeId === request.leaveTypeId,
        )?.balance ?? 0;
      if (available < paidDays) {
        return {
          ok: false,
          reason: "insufficient_balance",
          employeeName: employee.name,
          leaveTypeName: leaveType.name,
          available,
          requested: paidDays,
        };
      }
    }

    // One all-or-nothing section: status, balance + ledger, audit row and the notification.
    const balanceAfter = atomically((): number | null => {
      let after: number | null = null;
      if (decision === "approve" && leaveType.tracksBalance && paidDays > 0) {
        let bal = mockDb.leaveBalances.find(
          (b) => b.userId === request.userId && b.leaveTypeId === request.leaveTypeId,
        );
        if (!bal) {
          bal = {
            id: crypto.randomUUID(),
            userId: request.userId,
            leaveTypeId: request.leaveTypeId,
            balance: 0,
            updatedAt: now,
          };
          mockDb.leaveBalances.push(bal);
        }
        bal.balance = addDays(bal.balance, -paidDays);
        bal.updatedAt = now;
        after = bal.balance;
        // TASK-029: the ledger row for this change (mirrors the SQL statement).
        appendLedger({
          userId: request.userId,
          leaveTypeId: request.leaveTypeId,
          delta: -paidDays,
          balanceAfter: bal.balance,
          source: "approval",
          sourceKey: `approval:${request.id}`,
          leaveRequestId: request.id,
          actorId,
          occurredAt: now,
        });
      }

      Object.assign(request, {
        status,
        decidedBy: actorId,
        decidedAt: now,
        decisionReason: reason ?? null,
      });
      mockDb.auditLog.push({
        id: crypto.randomUUID(),
        leaveRequestId: request.id,
        actorId,
        action: status,
        occurredAt: now,
      });
      writeRequestDecidedMemory(request.id, now);
      return after;
    });

    return {
      ok: true,
      request: { ...request },
      leaveType,
      employee: { id: employee.id, name: employee.name, email: employee.email },
      decidedBy: { id: actor.id, name: actor.name },
      days,
      balanceAfter,
    };
  },
};

/**
 * CancelStore over the in-memory mock DB (TASK-028) — the same rules and outcomes as Postgres
 * (parity-tested), all-or-nothing via `atomically`.
 */
export const memoryCancelStore: CancelStore = {
  async cancelWithAudit({ requestId, actorId, today }) {
    const request = mockDb.leaveRequests.find((r) => r.id === requestId);
    if (!request || request.isDeleted) return { ok: false, reason: "not_found" };
    if (request.userId !== actorId) return { ok: false, reason: "not_yours" };
    if (request.status === "approved" && request.startDate <= today) {
      return { ok: false, reason: "started" };
    }
    if (request.status !== "pending" && request.status !== "approved") {
      return { ok: false, reason: "not_cancellable" };
    }
    // Mirrors the DB backstop (audit_log_one_cancellation_per_request).
    if (mockDb.auditLog.some((a) => a.leaveRequestId === requestId && a.action === "cancelled")) {
      throw new Error("duplicate cancellation (audit_log_one_cancellation_per_request)");
    }
    const leaveType = mockDb.leaveTypes.find((t) => t.id === request.leaveTypeId)!;
    const wasApproved = request.status === "approved";
    const now = new Date().toISOString();

    const restoredDays = atomically((): number | null => {
      Object.assign(request, { status: "cancelled", cancelledAt: now });
      let restored: number | null = null;
      if (wasApproved && leaveType.tracksBalance) {
        const approval = mockDb.balanceLedger.find((e) => e.sourceKey === `approval:${request.id}`);
        // TASK-084: a fully unpaid approval deducted nothing — nothing to credit back.
        const credit = approval ? -approval.delta : addDays(request.days, -request.unpaidDays);
        if (credit > 0) {
          let bal = mockDb.leaveBalances.find(
            (b) => b.userId === request.userId && b.leaveTypeId === request.leaveTypeId,
          );
          if (!bal) {
            bal = {
              id: crypto.randomUUID(),
              userId: request.userId,
              leaveTypeId: request.leaveTypeId,
              balance: 0,
              updatedAt: now,
            };
            mockDb.leaveBalances.push(bal);
          }
          bal.balance = addDays(bal.balance, credit);
          bal.updatedAt = now;
          appendLedger({
            userId: request.userId,
            leaveTypeId: request.leaveTypeId,
            delta: credit,
            balanceAfter: bal.balance,
            source: "cancellation",
            sourceKey: `cancellation:${request.id}`,
            leaveRequestId: request.id,
            actorId,
            occurredAt: now,
          });
          restored = credit;
        }
      }
      mockDb.auditLog.push({
        id: crypto.randomUUID(),
        leaveRequestId: request.id,
        actorId,
        action: "cancelled",
        occurredAt: now,
      });
      writeRequestCancelledMemory(request.id, wasApproved, now);
      return restored;
    });

    return { ok: true, request: { ...request }, leaveType, wasApproved, restoredDays };
  },
};
