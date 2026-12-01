import { addDays } from "@/lib/data/decimal";
import {
  hasKeepBothException,
  memoryChargingLeave,
  memoryLeaveCharges,
} from "@/lib/data/mock/conflicts";
import { appendLedger, atomically, mockDb } from "@/lib/data/mock/store";
import { canDecide, hasApprover } from "@/lib/leave-requests/approver";
import {
  writeConflictExceptionMemory,
  writeWorkRequestDecidedMemory,
  writeWorkRequestSubmittedMemory,
} from "@/lib/notifications/memory";
import type { WorkRequestStore } from "@/lib/work-requests/store";
import type {
  OpenConflict,
  PayrollRecord,
  WorkConflictException,
  WorkRequest,
  WorkRequestEvent,
} from "@/lib/work-requests/types";

const dbError = (code: string, constraint: string) =>
  Object.assign(new Error(`${constraint} violated`), { code, constraint });

function event(
  workRequestId: string,
  action: WorkRequestEvent["action"],
  actorId: string | null,
  details: Record<string, unknown>,
  now: string,
  reason: string | null = null,
) {
  mockDb.workRequestEvents.push({
    id: crypto.randomUUID(),
    workRequestId,
    action,
    actorId,
    details,
    reason,
    occurredAt: now,
  });
}

/** Two-decimal rounding of hours ÷ hours-per-day (SQL round(numeric, 2), half away from zero). */
const ctoDaysOf = (hours: number, perDay: number) => Math.round((hours * 100) / perDay) / 100;

/**
 * TASK-038 Phase B — WorkRequestStore over the mock DB, with the database's rules (parity-tested).
 * Each method checks first, then writes in one `atomically` section.
 */
export const memoryWorkRequestStore: WorkRequestStore = {
  async getHolidayOn(date) {
    const h = mockDb.holidays.find((x) => x.date === date && x.removedAt === null);
    return h ? { id: h.id, name: h.name, kind: h.kind } : null;
  },

  async getCtoHoursPerDay() {
    const s = mockDb.appSettings.find((x) => x.key === "cto_hours_per_day");
    return s ? s.value : null;
  },

  async findChargingLeave(userId, date) {
    if (hasKeepBothException(userId, date)) return null;
    const leave = memoryChargingLeave(userId, date);
    if (!leave) return null;
    return {
      leaveType: mockDb.leaveTypes.find((t) => t.id === leave.leaveTypeId)!.name,
      startDate: leave.startDate,
      endDate: leave.endDate,
      status: leave.status as "pending" | "approved",
    };
  },

  async insertWithAudit(input) {
    if (!hasApprover(mockDb.users, input.userId)) return null;
    // TASK-060: mirrors the work_requests_leave_conflict trigger (same SQLSTATE + constraint).
    if (
      memoryChargingLeave(input.userId, input.workDate) &&
      !hasKeepBothException(input.userId, input.workDate)
    ) {
      throw dbError("23514", "work_requests_leave_conflict");
    }
    if (
      mockDb.workRequests.some(
        (w) =>
          w.userId === input.userId &&
          w.workDate === input.workDate &&
          (w.status === "pending" || w.status === "approved"),
      )
    ) {
      throw dbError("23505", "work_requests_one_live_per_date");
    }
    const now = new Date().toISOString();
    const request: WorkRequest = {
      id: crypto.randomUUID(),
      ...input,
      status: "pending",
      decidedBy: null,
      decidedAt: null,
      decisionReason: null,
      ctoDays: null,
      createdAt: now,
    };
    atomically(() => {
      mockDb.workRequests.push(request);
      event(
        request.id,
        "submitted",
        input.userId,
        {
          classification: input.classification,
          hours: input.hours,
          compensation: input.compensation,
        },
        now,
      );
      writeWorkRequestSubmittedMemory(request.id, now);
    });
    return { ...request };
  },

  async decideWithAudit({ id, actorId, decision, reason, ctoHoursPerDay }) {
    const w = mockDb.workRequests.find((x) => x.id === id);
    if (!w) return { ok: false, reason: "not_found" };
    if (w.userId === actorId) return { ok: false, reason: "own_request" };
    if (!canDecide(mockDb.users, actorId, w.userId)) return { ok: false, reason: "not_report" };
    if (w.status !== "pending") return { ok: false, reason: "already_decided" };
    const now = new Date().toISOString();
    const status = decision === "approve" ? "approved" : "rejected";
    const ctoDays =
      status === "approved" && w.compensation === "cto" && ctoHoursPerDay
        ? ctoDaysOf(w.hours, ctoHoursPerDay)
        : null;
    // Mirrors the work_requests_cto_days check: no setting → no CTO credit, nothing written.
    if (status === "approved" && w.compensation === "cto" && ctoDays === null) {
      throw dbError("23514", "work_requests_cto_days");
    }
    let payroll: PayrollRecord | null = null;
    atomically(() => {
      Object.assign(w, {
        status,
        decidedBy: actorId,
        decidedAt: now,
        decisionReason: reason,
        ctoDays,
      });
      if (status === "approved" && w.compensation === "cto") {
        const cto = mockDb.leaveTypes.find((t) => t.tracksBalance && !t.accrues)!;
        let bal = mockDb.leaveBalances.find(
          (b) => b.userId === w.userId && b.leaveTypeId === cto.id,
        );
        if (!bal) {
          bal = {
            id: crypto.randomUUID(),
            userId: w.userId,
            leaveTypeId: cto.id,
            balance: 0,
            updatedAt: now,
          };
          mockDb.leaveBalances.push(bal);
        }
        bal.balance = addDays(bal.balance, ctoDays!);
        bal.updatedAt = now;
        appendLedger({
          userId: w.userId,
          leaveTypeId: cto.id,
          delta: ctoDays!,
          balanceAfter: bal.balance,
          source: "compensation",
          sourceKey: `compensation:${w.id}`,
          leaveRequestId: null,
          actorId,
          occurredAt: now,
        });
      } else if (status === "approved") {
        if (mockDb.payrollRecords.some((p) => p.workRequestId === w.id)) {
          throw dbError("23505", "payroll_compensation_records_request_key");
        }
        payroll = {
          id: crypto.randomUUID(),
          workRequestId: w.id,
          userId: w.userId,
          workDate: w.workDate,
          classification: w.classification,
          hours: w.hours,
          status: "approved",
          processedBy: null,
          processedAt: null,
          payrollReference: null,
          createdAt: now,
        };
        mockDb.payrollRecords.push(payroll);
      }
      event(
        w.id,
        status,
        actorId,
        { compensation: w.compensation, hours: w.hours, ctoDays },
        now,
        reason,
      );
      writeWorkRequestDecidedMemory(w.id, now);
    });
    return {
      ok: true,
      request: { ...w },
      payroll: payroll ? { ...(payroll as PayrollRecord) } : null,
    };
  },

  async cancelWithAudit({ id, actorId }) {
    const w = mockDb.workRequests.find((x) => x.id === id);
    if (!w) return { ok: false, reason: "not_found" };
    if (w.userId !== actorId) return { ok: false, reason: "not_yours" };
    if (w.status !== "pending") return { ok: false, reason: "not_pending" };
    const now = new Date().toISOString();
    atomically(() => {
      w.status = "cancelled";
      event(w.id, "cancelled", actorId, {}, now);
    });
    return { ok: true, request: { ...w } };
  },

  async processPayrollWithAudit({ recordId, actorId, payrollReference }) {
    const p = mockDb.payrollRecords.find((x) => x.id === recordId);
    if (!p) return { ok: false, reason: "not_found" };
    if (p.userId === actorId) return { ok: false, reason: "own_record" };
    if (p.status !== "approved") return { ok: false, reason: "already_processed" };
    const now = new Date().toISOString();
    atomically(() => {
      Object.assign(p, {
        status: "processed",
        processedBy: actorId,
        processedAt: now,
        payrollReference,
      });
      event(p.workRequestId, "payroll_processed", actorId, { payrollReference }, now);
    });
    return { ok: true, record: { ...p } };
  },

  // TASK-060 — mirrors work_conflict_exceptions_valid + its constraints (same names).
  async recordConflictException(input) {
    const actor = mockDb.users.find((u) => u.id === input.createdBy);
    if (actor?.role !== "hr_admin") throw dbError("23514", "work_conflict_exceptions_hr_only");
    if (input.createdBy === input.userId) {
      throw dbError("23514", "work_conflict_exceptions_not_own");
    }
    if (input.origin === "new_conflict" && input.disposition !== "keep_both") {
      throw dbError("23514", "work_conflict_exceptions_new_keeps_both");
    }
    const len = input.reason.trim().length;
    if (len < 3 || len > 500) throw dbError("23514", "work_conflict_exceptions_reason_length");
    if (input.leaveRequestId) {
      const lr = mockDb.leaveRequests.find((r) => r.id === input.leaveRequestId);
      if (!lr || lr.userId !== input.userId || !memoryLeaveCharges(lr, input.workDate)) {
        throw dbError("23514", "work_conflict_exceptions_records_match");
      }
    }
    if (input.workRequestId) {
      const w = mockDb.workRequests.find((r) => r.id === input.workRequestId);
      if (!w || w.userId !== input.userId || w.workDate !== input.workDate) {
        throw dbError("23514", "work_conflict_exceptions_records_match");
      }
    }
    const liveWork = mockDb.workRequests.some(
      (w) =>
        w.userId === input.userId &&
        w.workDate === input.workDate &&
        (w.status === "pending" || w.status === "approved"),
    );
    if (!memoryChargingLeave(input.userId, input.workDate) && !liveWork) {
      throw dbError("23514", "work_conflict_exceptions_no_conflict");
    }
    if (
      mockDb.workConflictExceptions.some(
        (e) =>
          e.userId === input.userId &&
          e.workDate === input.workDate &&
          e.disposition === input.disposition,
      )
    ) {
      throw dbError("23505", "work_conflict_exceptions_one_per_date");
    }
    const now = new Date().toISOString();
    const record: WorkConflictException = { id: crypto.randomUUID(), ...input, createdAt: now };
    atomically(() => {
      mockDb.workConflictExceptions.push(record);
      if (input.workRequestId) {
        event(
          input.workRequestId,
          "conflict_exception",
          input.createdBy,
          { disposition: input.disposition, leaveRequestId: input.leaveRequestId },
          now,
          input.reason,
        );
      }
      writeConflictExceptionMemory(record.id, now);
    });
    return { ...record };
  },

  async listOpenConflicts() {
    const out: OpenConflict[] = [];
    for (const w of mockDb.workRequests) {
      if (w.status !== "pending" && w.status !== "approved") continue;
      if (
        mockDb.workConflictExceptions.some(
          (e) => e.userId === w.userId && e.workDate === w.workDate,
        )
      ) {
        continue;
      }
      const lr = memoryChargingLeave(w.userId, w.workDate);
      if (!lr) continue;
      out.push({
        userId: w.userId,
        employeeName: mockDb.users.find((u) => u.id === w.userId)!.name,
        workDate: w.workDate,
        workRequestId: w.id,
        workStatus: w.status,
        leaveRequestId: lr.id,
        leaveType: mockDb.leaveTypes.find((t) => t.id === lr.leaveTypeId)!.name,
        leaveStartDate: lr.startDate,
        leaveEndDate: lr.endDate,
        leaveStatus: lr.status as "pending" | "approved",
      });
    }
    return out.sort(
      (a, b) =>
        a.workDate.localeCompare(b.workDate) || a.employeeName.localeCompare(b.employeeName),
    );
  },
};
