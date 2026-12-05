"use server";

import { revalidatePath } from "next/cache";
import { isAppError } from "@/lib/api/errors";
import { getSession } from "@/lib/auth/session";
import { repository } from "@/lib/data/repositories";
import type { PolicyVersionView } from "@/lib/data/types";
import { toAppError } from "@/lib/db/errors";
import { logger } from "@/lib/logger";
import { getPolicyDeps, schedulePolicy, withdrawPolicy } from "@/lib/policies";
import type { PolicyWarning } from "@/lib/policies/schedule";

type Failure = { success: false; error: { code: string; message: string } };
const expired: Failure = {
  success: false,
  error: { code: "UNAUTHENTICATED", message: "Your session has expired. Sign in again." },
};

function fail(error: unknown, what: string, userId: string): Failure {
  const known = isAppError(error) ? error : toAppError(error);
  if (known && known.status < 500) {
    return { success: false, error: { code: known.code, message: known.message } };
  }
  logger.error({ err: error, userId }, `${what} action failed`);
  return {
    success: false,
    error: { code: "INTERNAL_ERROR", message: "Something went wrong. Please try again." },
  };
}

/**
 * TASK-039 — form transport for the services behind POST /api/policies and
 * POST /api/policies/versions/:id/withdraw. The HR actor comes from the session only.
 */
export async function schedulePolicyAction(
  input: unknown,
): Promise<{ success: true; warnings: PolicyWarning[] } | Failure> {
  const session = await getSession();
  if (!session) return expired;
  try {
    const { warnings } = await schedulePolicy(session, input, getPolicyDeps());
    revalidatePath("/policies");
    return { success: true, warnings };
  } catch (error) {
    return fail(error, "schedule policy", session.userId);
  }
}

export async function withdrawPolicyAction(
  versionId: string,
): Promise<{ success: true } | Failure> {
  const session = await getSession();
  if (!session) return expired;
  try {
    await withdrawPolicy(session, { versionId }, getPolicyDeps());
    revalidatePath("/policies");
    return { success: true };
  } catch (error) {
    return fail(error, "withdraw policy", session.userId);
  }
}

/** HR only — one (user, type)'s history for the History dialog. */
export async function policyHistoryAction(
  userId: string,
  leaveTypeId: string,
): Promise<{ success: true; versions: PolicyVersionView[] } | Failure> {
  const session = await getSession();
  if (!session) return expired;
  if (session.role !== "hr_admin") {
    return {
      success: false,
      error: { code: "FORBIDDEN", message: "Only HR Admins can view policy history." },
    };
  }
  try {
    return { success: true, versions: await repository.listPolicyVersions(userId, leaveTypeId) };
  } catch (error) {
    return fail(error, "policy history", session.userId);
  }
}
