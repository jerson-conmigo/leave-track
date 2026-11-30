"use server";

import { revalidatePath } from "next/cache";
import { isAppError } from "@/lib/api/errors";
import { getSession } from "@/lib/auth/session";
import type { ActionResult } from "@/lib/data/types";
import { toAppError } from "@/lib/db/errors";
import { addHoliday, getHolidayDeps, removeHoliday } from "@/lib/holidays";
import { logger } from "@/lib/logger";

async function run(
  what: string,
  fn: (s: NonNullable<Awaited<ReturnType<typeof getSession>>>) => Promise<unknown>,
): Promise<ActionResult> {
  const session = await getSession();
  if (!session) {
    return {
      success: false,
      error: { code: "UNAUTHENTICATED", message: "Your session has expired. Sign in again." },
    };
  }
  try {
    await fn(session);
    revalidatePath("/holidays");
    revalidatePath("/requests/new"); // the business-day preview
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

/** TASK-038 — form transport for POST /api/holidays and /api/holidays/:id/remove. */
export async function addHolidayAction(input: unknown): Promise<ActionResult> {
  return run("add holiday", (s) => addHoliday(s, input, getHolidayDeps()));
}

export async function removeHolidayAction(id: string): Promise<ActionResult> {
  return run("remove holiday", (s) => removeHoliday(s, { id }, getHolidayDeps()));
}
