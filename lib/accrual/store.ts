export type AccrualTrigger = "cron" | "manual";

export type AccruedPeriod = {
  period: string;
  usersAccrued: number;
  daysAccrued: number;
  /** TASK-035: scheduled recovery deductions applied while claiming this month. */
  recoveriesApplied: number;
  daysRecovered: number;
};

export type AccrualOutcome =
  | { status: "accrued"; accrued: AccruedPeriod[] } // accrued may be [] (up to date)
  | { status: "too_far_behind"; monthsMissing: number };

/**
 * Persistence port for the monthly accrual (TASK-017, ADR-LeaveTrack-E002).
 * One atomic unit: claim each missing month in the accrual_runs ledger (unique
 * period — a month already claimed by another run is skipped), add each tracked
 * policy's accrual_per_month to its balance, and record the run's audit fields.
 * TASK-035 (ADR-LeaveTrack-E006 §4): in the SAME unit, after each claimed month's
 * credit, apply every unapplied balance_recoveries row due by that month (its stored
 * amount, never the current rate) — one balance + ledger write and one
 * `recovery_applied` event per row, so each scheduled period is deducted exactly once.
 */
export interface AccrualStore {
  runAccrual(input: {
    now: Date;
    trigger: AccrualTrigger;
    maxCatchUpMonths: number;
  }): Promise<AccrualOutcome>;
}
