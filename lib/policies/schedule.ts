import { currentPeriod } from "@/lib/accrual/periods";
import { AppError } from "@/lib/api/errors";
import type { Session } from "@/lib/auth/session";
import type { LeavePolicyVersion } from "@/lib/data/types";
import { formatDays, formatMonth } from "@/lib/format";
import { logger } from "@/lib/logger";
import type { PolicyStore } from "@/lib/policies/store";
import {
  addMonths,
  POLICY_MAX_MONTHS_AHEAD,
  SchedulePolicySchema,
  WithdrawPolicySchema,
} from "@/lib/policies/validation";

export type PolicyDeps = { store: PolicyStore; now?: Date };

export type PolicyWarning = {
  code: "BELOW_RECOVERY_DEDUCTION";
  message: string;
  period: string;
  amount: number;
};

function requireHr(session: Pick<Session, "role">) {
  if (session.role !== "hr_admin") {
    throw new AppError("FORBIDDEN", "Only HR Admins can change leave policies.");
  }
}

/**
 * TASK-039 (US-18 AC1) — an HR Admin schedules an accrual rate for an existing employee and a
 * tracked type: the first policy, or a change from the current (not yet accrued) or a future
 * month. Never their own policy. The database refuses an already-accrued month and a duplicate
 * live month (409 via toAppError). A rate below an agreed upcoming recovery deduction is
 * allowed, with a warning; the agreed amounts are never changed (TASK-035 AC3).
 */
export async function schedulePolicy(
  session: Pick<Session, "userId" | "role">,
  rawInput: unknown,
  { store, now = new Date() }: PolicyDeps,
): Promise<{ version: LeavePolicyVersion; warnings: PolicyWarning[] }> {
  requireHr(session);
  const parsed = SchedulePolicySchema.safeParse(rawInput);
  if (!parsed.success) {
    throw new AppError("VALIDATION_ERROR", parsed.error.issues[0]?.message ?? "Invalid policy.");
  }
  const input = parsed.data;
  if (input.userId === session.userId) {
    throw new AppError("FORBIDDEN", "You can't change your own leave policy.");
  }
  const thisMonth = currentPeriod(now);
  if (input.effectiveFrom < thisMonth) {
    throw new AppError("VALIDATION_ERROR", "A policy can't take effect in a past month.");
  }
  if (input.effectiveFrom > addMonths(thisMonth, POLICY_MAX_MONTHS_AHEAD)) {
    throw new AppError(
      "VALIDATION_ERROR",
      `Schedule at most ${POLICY_MAX_MONTHS_AHEAD} months ahead.`,
    );
  }

  const outcome = await store.scheduleWithAudit({ ...input, actorId: session.userId });
  if (!outcome.ok) {
    if (outcome.reason === "not_found") {
      throw new AppError("NOT_FOUND", "That employee or leave type doesn't exist.");
    }
    if (outcome.reason === "not_accruing") {
      throw new AppError(
        "VALIDATION_ERROR",
        "CTO is credited only by approved holiday / rest day work, so it has no accrual policy.",
      );
    }
    throw new AppError(
      "VALIDATION_ERROR",
      "This leave type doesn't track a balance, so it has no policy.",
    );
  }
  const warnings = outcome.recoveriesAboveRate.map((r) => ({
    code: "BELOW_RECOVERY_DEDUCTION" as const,
    period: r.period,
    amount: r.amount,
    message: `An agreed recovery of ${formatDays(r.amount)} is deducted in ${formatMonth(r.period)}, more than the new ${formatDays(input.accrualPerMonth)} a month. The agreed amount still applies, so the balance will go down that month.`,
  }));
  logger.info(
    {
      event: "policy.scheduled",
      versionId: outcome.version.id,
      userId: input.userId,
      by: session.userId,
      warnings: warnings.length,
    },
    "leave policy scheduled",
  );
  return { version: outcome.version, warnings };
}

/**
 * TASK-039 — withdraw a version entered by mistake, before its month is accrued (the database
 * refuses it afterwards). The row stays in the history with who withdrew it and when.
 */
export async function withdrawPolicy(
  session: Pick<Session, "userId" | "role">,
  rawInput: unknown,
  { store }: PolicyDeps,
): Promise<{ version: LeavePolicyVersion }> {
  requireHr(session);
  const parsed = WithdrawPolicySchema.safeParse(rawInput);
  if (!parsed.success) {
    throw new AppError("VALIDATION_ERROR", parsed.error.issues[0]?.message ?? "Invalid request.");
  }
  const owner = await store.ownerOf(parsed.data.versionId);
  if (!owner) throw new AppError("NOT_FOUND", "That policy version doesn't exist.");
  if (owner.userId === session.userId) {
    throw new AppError("FORBIDDEN", "You can't change your own leave policy.");
  }
  const outcome = await store.withdrawWithAudit({
    versionId: parsed.data.versionId,
    actorId: session.userId,
  });
  if (!outcome.ok) {
    if (outcome.reason === "not_found") {
      throw new AppError("NOT_FOUND", "That policy version doesn't exist.");
    }
    throw new AppError("CONFLICT", "That scheduled rate was already withdrawn.");
  }
  logger.info(
    { event: "policy.withdrawn", versionId: outcome.version.id, by: session.userId },
    "leave policy version withdrawn",
  );
  return { version: outcome.version };
}
