import { mockDb } from "@/lib/data/mock/store";
import type { LeavePolicyVersion } from "@/lib/data/types";
import type { PolicyStore } from "@/lib/policies/store";

/** Mirrors the database errors (same SQLSTATE + constraint name, so toAppError maps them alike). */
const dbError = (code: string, constraint: string, message: string) =>
  Object.assign(new Error(message), { code, constraint });

/** public.policy_month_not_accrued — any accrual run for this month or later refuses it. */
function assertNotAccrued(month: string) {
  if (mockDb.accrualRuns.some((r) => r.period >= month)) {
    throw dbError(
      "23514",
      "policy_effective_month_already_accrued",
      `Accrual has already run for ${month.slice(0, 7)} or later.`,
    );
  }
}

/**
 * TASK-039 — PolicyStore over the in-memory mock DB, with the database's rules (parity-tested):
 * tracked type, one live version per (user, type, month), no already-accrued month, append-only
 * except a one-time withdrawal. Synchronous after the checks, so each change is all-or-nothing.
 */
export const memoryPolicyStore: PolicyStore = {
  async scheduleWithAudit(input) {
    const user = mockDb.users.find((u) => u.id === input.userId);
    const type = mockDb.leaveTypes.find((t) => t.id === input.leaveTypeId);
    if (!user || !type) return { ok: false, reason: "not_found" };
    if (!type.tracksBalance) return { ok: false, reason: "untracked" };
    if (!type.accrues) return { ok: false, reason: "not_accruing" }; // TASK-038 CTO
    if (
      mockDb.leavePolicyVersions.some(
        (v) =>
          v.userId === input.userId &&
          v.leaveTypeId === input.leaveTypeId &&
          v.effectiveFrom === input.effectiveFrom &&
          v.withdrawnAt === null,
      )
    ) {
      throw dbError("23505", "leave_policy_versions_user_type_month_key", "duplicate month");
    }
    assertNotAccrued(input.effectiveFrom);
    const version: LeavePolicyVersion = {
      id: crypto.randomUUID(),
      userId: input.userId,
      leaveTypeId: input.leaveTypeId,
      accrualPerMonth: input.accrualPerMonth,
      effectiveFrom: input.effectiveFrom,
      createdBy: input.actorId,
      createdAt: new Date().toISOString(),
      withdrawnAt: null,
      withdrawnBy: null,
    };
    mockDb.leavePolicyVersions.push(version);
    const resolutions = new Set(
      mockDb.balanceResolutions
        .filter(
          (r) =>
            r.userId === input.userId &&
            r.leaveTypeId === input.leaveTypeId &&
            (r.status === "accepted" || r.status === "finalized"),
        )
        .map((r) => r.id),
    );
    const recoveriesAboveRate = mockDb.balanceRecoveries
      .filter(
        (rc) =>
          resolutions.has(rc.resolutionId) &&
          rc.appliedAt === null &&
          rc.period >= input.effectiveFrom &&
          rc.amount > input.accrualPerMonth,
      )
      .sort(
        (a, b) => a.period.localeCompare(b.period) || a.resolutionId.localeCompare(b.resolutionId),
      )
      .map((rc) => ({ period: rc.period, amount: rc.amount }));
    return { ok: true, version: { ...version }, recoveriesAboveRate };
  },

  async withdrawWithAudit({ versionId, actorId }) {
    const v = mockDb.leavePolicyVersions.find((x) => x.id === versionId);
    if (!v) return { ok: false, reason: "not_found" };
    if (v.withdrawnAt !== null) return { ok: false, reason: "already_withdrawn" };
    assertNotAccrued(v.effectiveFrom);
    v.withdrawnAt = new Date().toISOString();
    v.withdrawnBy = actorId;
    return { ok: true, version: { ...v } };
  },

  async ownerOf(versionId) {
    const v = mockDb.leavePolicyVersions.find((x) => x.id === versionId);
    return v ? { userId: v.userId } : null;
  },
};
