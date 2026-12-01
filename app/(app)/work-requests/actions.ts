"use server";

import { revalidatePath } from "next/cache";
import { isAppError } from "@/lib/api/errors";
import { getSession, type Session } from "@/lib/auth/session";
import { repository } from "@/lib/data/repositories";
import type { ActionResult } from "@/lib/data/types";
import { toAppError } from "@/lib/db/errors";
import { logger } from "@/lib/logger";
import {
  cancelWorkRequest,
  decideWorkRequest,
  getWorkRequestDeps,
  processPayrollRecord,
  recordConflictException,
  submitWorkRequest,
} from "@/lib/work-requests";
import type { WorkRequestEventView } from "@/lib/work-requests/types";

async function run(what: string, fn: (s: Session) => Promise<unknown>): Promise<ActionResult> {
  const session = await getSession();
  if (!session) {
    return {
      success: false,
      error: { code: "UNAUTHENTICATED", message: "Your session has expired. Sign in again." },
    };
  }
  try {
    await fn(session);
    for (const path of ["/work-requests", "/approvals", "/payroll", "/balance", "/dashboard"]) {
      revalidatePath(path);
    }
    revalidatePath("/", "layout"); // notification bells
    return { success: true };
  } catch (error) {
    const known = isAppError(error) ? error : toAppError(error);
    if (known && known.status < 500) {
      return { success: false, error: { code: known.code, message: known.message } };
    }
    logger.error({ err: error, userId: session.userId }, `${what} action failed`);
    return {
      success: false,
      error: { code: "INTERNAL_ERROR", message: "Something went wrong. Please try again." },
    };
  }
}

/** TASK-038 Phase B — form transport for the /api/work-requests and payroll routes. */
export async function submitWorkRequestAction(input: unknown): Promise<ActionResult> {
  return run("submit work request", (s) => submitWorkRequest(s, input, getWorkRequestDeps()));
}
export async function decideWorkRequestAction(id: string, input: unknown): Promise<ActionResult> {
  return run("decide work request", (s) => decideWorkRequest(s, id, input, getWorkRequestDeps()));
}
export async function cancelWorkRequestAction(id: string): Promise<ActionResult> {
  return run("cancel work request", (s) => cancelWorkRequest(s, id, getWorkRequestDeps()));
}
export async function processPayrollAction(id: string, input: unknown): Promise<ActionResult> {
  return run("process payroll", (s) => processPayrollRecord(s, id, input, getWorkRequestDeps()));
}
/** TASK-060 — form transport for POST /api/work-requests/conflict-exceptions. */
export async function recordConflictExceptionAction(input: unknown): Promise<ActionResult> {
  return run("record conflict exception", (s) =>
    recordConflictException(s, input, getWorkRequestDeps()),
  );
}

/**
 * The history dialog: the requester, anyone who may decide it, or an HR Admin — the same audience
 * that can see the request in a list.
 */
export async function workRequestHistoryAction(
  id: string,
): Promise<
  | { success: true; events: WorkRequestEventView[] }
  | { success: false; error: { code: string; message: string } }
> {
  const session = await getSession();
  if (!session) {
    return { success: false, error: { code: "UNAUTHENTICATED", message: "Sign in again." } };
  }
  const visible =
    session.role === "hr_admin"
      ? await repository.listAllWorkRequests()
      : [
          ...(await repository.listMyWorkRequests(session.userId)),
          ...(await repository.listTeamWorkRequests(session.userId)),
        ];
  if (!visible.some((w) => w.id === id)) {
    return {
      success: false,
      error: { code: "NOT_FOUND", message: "That work request doesn't exist." },
    };
  }
  return { success: true, events: await repository.listWorkRequestEvents(id) };
}
