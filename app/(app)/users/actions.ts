"use server";

import { revalidatePath } from "next/cache";
import { isAppError } from "@/lib/api/errors";
import { getSession, type Session } from "@/lib/auth/session";
import { repository } from "@/lib/data/repositories";
import type { ActionResult } from "@/lib/data/types";
import { toAppError } from "@/lib/db/errors";
import { decideIdentityChange, getIdentityChangeDeps, overrideName } from "@/lib/identity-changes";
import { logger } from "@/lib/logger";
import { getMfaResetDeps, resetAuthenticator } from "@/lib/mfa";
import {
  createUser,
  deactivateUser,
  getUserAdminDeps,
  reactivateUser,
  updateUser,
} from "@/lib/users";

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
    for (const path of ["/users", "/audit", "/approvals", "/profile"]) revalidatePath(path);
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

/** TASK-043 — form transport for /api/users (HR only, checked in the service). */
export async function createUserAction(input: unknown): Promise<ActionResult> {
  return run("create user", (s) => createUser(s, input, getUserAdminDeps()));
}
export async function updateUserAction(id: string, input: unknown): Promise<ActionResult> {
  return run("update user", (s) => updateUser(s, id, input, getUserAdminDeps()));
}
export async function deactivateUserAction(id: string, input: unknown): Promise<ActionResult> {
  return run("deactivate user", (s) => deactivateUser(s, id, input, getUserAdminDeps()));
}
export async function reactivateUserAction(id: string): Promise<ActionResult> {
  return run("reactivate user", (s) => reactivateUser(s, id, getUserAdminDeps()));
}

// ── TASK-045 — HR: identity change decisions and name overrides ───────────────

export async function decideIdentityChangeAction(
  id: string,
  input: unknown,
): Promise<ActionResult> {
  return run("decide identity change", (s) =>
    decideIdentityChange(s, id, input, getIdentityChangeDeps()),
  );
}

export async function overrideNameAction(userId: string, input: unknown): Promise<ActionResult> {
  return run("override name", async (s) =>
    overrideName(s, userId, input, getIdentityChangeDeps(), await repository.getUserById(userId)),
  );
}

// ── TASK-064 — HR resets a lost authenticator ────────────────────────────────

export async function resetAuthenticatorAction(userId: string): Promise<ActionResult> {
  return run("reset authenticator", (s) => resetAuthenticator(s, userId, getMfaResetDeps()));
}
