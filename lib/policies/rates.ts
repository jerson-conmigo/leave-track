import type { LeavePolicyVersion } from "@/lib/data/types";

/**
 * TASK-039 — THE rate resolver (mirrors public.policy_rates_at / policy_rate_at, parity-tested).
 * The rate for a month is the latest LIVE version (not withdrawn) whose effective_from is on or
 * before that month. Every reader — accrual, balances, policies, the resolution D4 check, org
 * stats — goes through here (memory) or the SQL functions (Postgres); never read a version row.
 */
type Version = Pick<
  LeavePolicyVersion,
  "userId" | "leaveTypeId" | "accrualPerMonth" | "effectiveFrom" | "withdrawnAt"
>;

export type RateInEffect = { userId: string; leaveTypeId: string; accrualPerMonth: number };

/** Every (user, type) with a version in effect for `period` (YYYY-MM-01). */
export function ratesAt(versions: readonly Version[], period: string): RateInEffect[] {
  const latest = new Map<string, Version>();
  for (const v of versions) {
    if (v.withdrawnAt !== null || v.effectiveFrom > period) continue;
    const key = `${v.userId}:${v.leaveTypeId}`;
    const seen = latest.get(key);
    if (!seen || v.effectiveFrom > seen.effectiveFrom) latest.set(key, v);
  }
  return [...latest.values()].map((v) => ({
    userId: v.userId,
    leaveTypeId: v.leaveTypeId,
    accrualPerMonth: v.accrualPerMonth,
  }));
}

/** One (user, type)'s rate for `period`, or null when no version is in effect yet. */
export function rateAt(
  versions: readonly Version[],
  userId: string,
  leaveTypeId: string,
  period: string,
): number | null {
  return (
    ratesAt(
      versions.filter((v) => v.userId === userId && v.leaveTypeId === leaveTypeId),
      period,
    )[0]?.accrualPerMonth ?? null
  );
}
