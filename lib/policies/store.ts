import type { LeavePolicyVersion } from "@/lib/data/types";

/** An agreed recovery month (TASK-035) whose amount exceeds the new rate — a warning, not a block. */
export type RecoveryAboveRate = { period: string; amount: number };

export type ScheduleOutcome =
  | { ok: true; version: LeavePolicyVersion; recoveriesAboveRate: RecoveryAboveRate[] }
  | { ok: false; reason: "not_found" | "untracked" | "not_accruing" };

export type WithdrawOutcome =
  | { ok: true; version: LeavePolicyVersion }
  | { ok: false; reason: "not_found" | "already_withdrawn" };

/**
 * TASK-039 persistence port — the ONLY writer of leave_policy_versions (registered in
 * tests/leave-types/balance-writers.test.ts). Integrity is the database's: duplicate live month
 * (23505 leave_policy_versions_user_type_month_key), an already-accrued month (23514
 * policy_effective_month_already_accrued), untracked type (leave_type_must_track_balance),
 * append-only history. The memory store raises the same SQLSTATE + constraint names.
 */
export interface PolicyStore {
  scheduleWithAudit(input: {
    userId: string;
    leaveTypeId: string;
    accrualPerMonth: number;
    effectiveFrom: string;
    actorId: string;
  }): Promise<ScheduleOutcome>;
  withdrawWithAudit(input: { versionId: string; actorId: string }): Promise<WithdrawOutcome>;
  /** The version's (user, type) — for the "not your own policy" check before withdrawing. */
  ownerOf(versionId: string): Promise<{ userId: string } | null>;
}
