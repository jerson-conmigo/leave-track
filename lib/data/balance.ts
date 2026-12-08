import { addDays, sumDays } from "@/lib/data/decimal";
import type { BalanceSummary, LeaveBalance, LeaveType } from "@/lib/data/types";

/**
 * TASK-038: `days` is the count STORED on the request at submission (never recounted).
 * TASK-084: `unpaidDays` of them are not held back — only `days − unpaidDays` is reserved.
 */
export type PendingRange = {
  leaveTypeId: string;
  startDate: string;
  endDate: string;
  days: number;
  unpaidDays: number;
};

/** The days a pending request holds back from the balance (TASK-084). */
export const reservedDays = (r: Pick<PendingRange, "days" | "unpaidDays">) =>
  addDays(r.days, -r.unpaidDays);

/**
 * Single source of the US-02 balance rules, shared by every repository so the
 * mock and Postgres implementations cannot drift:
 *  - confirmed: the balance row (0 if none); null for untracked types (Unpaid, US-08)
 *  - pending:   paid days held by the user's pending, non-deleted requests — shown SEPARATELY,
 *               never deducted from confirmed (US-02 AC2)
 *  - available: confirmed − pending; null when untracked
 *  - asOf:      the last completed accrual run (US-02 AC1); null if untracked or none yet
 * Callers pass only the user's rows; order follows `leaveTypes`.
 */
export function buildBalanceSummaries(input: {
  leaveTypes: LeaveType[];
  balances: Pick<LeaveBalance, "leaveTypeId" | "balance">[];
  /** TASK-039: the rates IN EFFECT this month (lib/policies/rates.ts), not raw versions. */
  policies: { leaveTypeId: string; accrualPerMonth: number }[];
  pendingRanges: PendingRange[];
  lastAccrualAt: string | null;
}): BalanceSummary[] {
  const { leaveTypes, balances, policies, pendingRanges, lastAccrualAt } = input;
  return leaveTypes.map((leaveType) => {
    const pending = sumDays(
      pendingRanges.filter((r) => r.leaveTypeId === leaveType.id).map(reservedDays),
    );
    const confirmed = leaveType.tracksBalance
      ? (balances.find((b) => b.leaveTypeId === leaveType.id)?.balance ?? 0)
      : null;
    return {
      leaveType,
      confirmed,
      pending,
      available: confirmed === null ? null : addDays(confirmed, -pending),
      accrualPerMonth:
        policies.find((p) => p.leaveTypeId === leaveType.id)?.accrualPerMonth ?? null,
      // TASK-038 Phase B: CTO (non-accruing) has no "as of last accrual".
      asOf: leaveType.tracksBalance && leaveType.accrues ? lastAccrualAt : null,
    };
  });
}

/**
 * Balance hint for ONE request in a manager's queue (US-03/US-04): the
 * employee's confirmed balance (0 if no row) minus their OTHER pending requests
 * of the same type. The request under review is excluded so it isn't counted
 * twice. null for untracked types (Unpaid, US-08). Shared by every repository.
 */
export function availableForRequest(input: {
  tracksBalance: boolean;
  confirmed: number | undefined;
  pendingRanges: (PendingRange & { id: string })[];
  request: { id: string; leaveTypeId: string };
}): number | null {
  const { tracksBalance, confirmed, pendingRanges, request } = input;
  if (!tracksBalance) return null;
  const otherPending = sumDays(
    pendingRanges
      .filter((r) => r.leaveTypeId === request.leaveTypeId && r.id !== request.id)
      .map(reservedDays),
  );
  return addDays(confirmed ?? 0, -otherPending);
}
