import { mockDb } from "@/lib/data/mock/store";

/**
 * TASK-039 — set a test rate the way the app does: a NEW policy version (history is append-only),
 * effective from the first month after the seeded accrual (2026-11) unless told otherwise. Use
 * the same `from` for both stores to keep them in parity.
 */
export const RATE_FROM = "2026-12-01";

type Queryable = { query: (sql: string, params?: unknown[]) => Promise<unknown> };

export async function setRateSql(
  db: Queryable,
  userId: string,
  leaveTypeId: string,
  rate: number,
  from = RATE_FROM,
): Promise<void> {
  // Replacing a rate already scheduled for that month = withdraw it first (the only update the
  // append-only history allows), exactly as an HR Admin would.
  await db.query(
    `update leave_policy_versions set withdrawn_at = now(), withdrawn_by = $1
      where user_id = $1 and leave_type_id = $2 and effective_from = $3::date
        and withdrawn_at is null`,
    [userId, leaveTypeId, from],
  );
  await db.query(
    `insert into leave_policy_versions (user_id, leave_type_id, accrual_per_month, effective_from)
     values ($1, $2, $3, $4::date)`,
    [userId, leaveTypeId, rate, from],
  );
}

export function setRateMemory(
  userId: string,
  leaveTypeId: string,
  rate: number,
  from = RATE_FROM,
): void {
  for (const v of mockDb.leavePolicyVersions) {
    if (
      v.userId === userId &&
      v.leaveTypeId === leaveTypeId &&
      v.effectiveFrom === from &&
      v.withdrawnAt === null
    ) {
      v.withdrawnAt = new Date().toISOString();
      v.withdrawnBy = userId;
    }
  }
  mockDb.leavePolicyVersions.push({
    id: crypto.randomUUID(),
    userId,
    leaveTypeId,
    accrualPerMonth: rate,
    effectiveFrom: from,
    createdBy: null,
    createdAt: new Date().toISOString(),
    withdrawnAt: null,
    withdrawnBy: null,
  });
}
