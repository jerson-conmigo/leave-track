import { currentPeriod, monthsToAccrue } from "@/lib/accrual/periods";
import type { AccrualStore, AccruedPeriod } from "@/lib/accrual/store";
import { addDays, sumDays } from "@/lib/data/decimal";
import { appendLedger, mockDb } from "@/lib/data/mock/store";
import { ratesAt } from "@/lib/policies/rates";

/**
 * TASK-035 — mirrors the Postgres applyRecoveries: every unapplied recovery due by `period`
 * (tracked type only), ordered by (period, resolution), deducts its STORED amount with one
 * ledger row (`recovery:<resolution>:<period>`), marks it applied and records a
 * `recovery_applied` event. Returns the amounts applied.
 */
function applyRecoveries(period: string, now: string): number[] {
  const tracked = new Set(mockDb.leaveTypes.filter((t) => t.tracksBalance).map((t) => t.id));
  const due = mockDb.balanceRecoveries
    .map((r) => ({ r, res: mockDb.balanceResolutions.find((x) => x.id === r.resolutionId)! }))
    .filter(
      ({ r, res }) => r.appliedAt === null && r.period <= period && tracked.has(res.leaveTypeId),
    )
    .sort(
      (a, b) =>
        a.r.period.localeCompare(b.r.period) || a.r.resolutionId.localeCompare(b.r.resolutionId),
    );
  const amounts: number[] = [];
  for (const { r, res } of due) {
    let bal = mockDb.leaveBalances.find(
      (b) => b.userId === res.userId && b.leaveTypeId === res.leaveTypeId,
    );
    if (!bal) {
      bal = {
        id: crypto.randomUUID(),
        userId: res.userId,
        leaveTypeId: res.leaveTypeId,
        balance: 0,
        updatedAt: now,
      };
      mockDb.leaveBalances.push(bal);
    }
    const before = bal.balance;
    bal.balance = addDays(bal.balance, -r.amount);
    bal.updatedAt = now;
    appendLedger({
      userId: res.userId,
      leaveTypeId: res.leaveTypeId,
      delta: -r.amount,
      balanceAfter: bal.balance,
      source: "recovery",
      sourceKey: `recovery:${r.resolutionId}:${r.period}`,
      leaveRequestId: null,
      actorId: null,
      occurredAt: now,
    });
    r.appliedAt = now;
    mockDb.balanceResolutionEvents.push({
      id: crypto.randomUUID(),
      resolutionId: r.resolutionId,
      action: "recovery_applied",
      actorId: null,
      balanceBefore: before,
      balanceAfter: bal.balance,
      details: { period: r.period, amount: r.amount, accrualPeriod: period },
      occurredAt: now,
    });
    amounts.push(r.amount);
  }
  return amounts;
}

/**
 * AccrualStore over the in-memory mock DB (local dev) — same rules as Postgres,
 * parity-tested. Day amounts use exact integer-hundredths arithmetic (decimal.ts).
 * Runs synchronously after the plan is computed, so a run is all-or-nothing.
 */
export const memoryAccrualStore: AccrualStore = {
  async runAccrual({ now, trigger, maxCatchUpMonths }) {
    const last = mockDb.accrualRuns.reduce<string | null>(
      (max, r) => (max === null || r.period > max ? r.period : max),
      null,
    );
    const plan = monthsToAccrue(last, currentPeriod(now), maxCatchUpMonths);
    if ("tooFarBehind" in plan)
      return { status: "too_far_behind", monthsMissing: plan.tooFarBehind };

    // TASK-038 Phase B: only accruing types (CTO never accrues) — mirrors `t.accrues` in SQL.
    const tracked = new Set(
      mockDb.leaveTypes.filter((t) => t.tracksBalance && t.accrues).map((t) => t.id),
    );

    const accrued: AccruedPeriod[] = [];
    for (const period of plan.periods) {
      if (mockDb.accrualRuns.some((r) => r.period === period)) continue; // claimed already
      // TASK-039: the rates IN EFFECT FOR THIS MONTH (same resolver as public.policy_rates_at).
      const policies = ratesAt(mockDb.leavePolicyVersions, period)
        .filter((p) => tracked.has(p.leaveTypeId) && p.accrualPerMonth > 0)
        .sort(
          (a, b) => a.userId.localeCompare(b.userId) || a.leaveTypeId.localeCompare(b.leaveTypeId),
        );
      const ranAt = new Date().toISOString();
      for (const p of policies) {
        let bal = mockDb.leaveBalances.find(
          (b) => b.userId === p.userId && b.leaveTypeId === p.leaveTypeId,
        );
        if (!bal) {
          bal = {
            id: crypto.randomUUID(),
            userId: p.userId,
            leaveTypeId: p.leaveTypeId,
            balance: 0,
            updatedAt: ranAt,
          };
          mockDb.leaveBalances.push(bal);
        }
        bal.balance = addDays(bal.balance, p.accrualPerMonth);
        bal.updatedAt = ranAt;
        // TASK-029: one ledger row per (period, user, type) — mirrors the SQL statement.
        appendLedger({
          userId: p.userId,
          leaveTypeId: p.leaveTypeId,
          delta: p.accrualPerMonth,
          balanceAfter: bal.balance,
          source: "accrual",
          sourceKey: `accrual:${period}:${p.userId}:${p.leaveTypeId}`,
          leaveRequestId: null,
          actorId: null,
          occurredAt: ranAt,
        });
      }
      const recovered = applyRecoveries(period, ranAt);
      const usersAccrued = new Set(policies.map((p) => p.userId)).size;
      const daysAccrued = sumDays(policies.map((p) => p.accrualPerMonth));
      mockDb.accrualRuns.push({
        period,
        ranAt,
        trigger,
        usersAccrued,
        daysAccrued,
        rates: policies.map((p) => ({
          userId: p.userId,
          leaveTypeId: p.leaveTypeId,
          accrualPerMonth: p.accrualPerMonth,
        })),
      });
      accrued.push({
        period,
        usersAccrued,
        daysAccrued,
        recoveriesApplied: recovered.length,
        daysRecovered: sumDays(recovered),
      });
    }
    return { status: "accrued", accrued };
  },
};
