"use server";

import { revalidatePath } from "next/cache";
import { isAppError } from "@/lib/api/errors";
import { getSession } from "@/lib/auth/session";
import type { ActionResult } from "@/lib/data/types";
import { toAppError } from "@/lib/db/errors";
import { logger } from "@/lib/logger";
import { getSettingsDeps, updateSetting } from "@/lib/settings";

/** TASK-040 — form transport for PUT /api/settings/:key (HR only, checked in the service). */
export async function updateSettingAction(key: string, value: number): Promise<ActionResult> {
  const session = await getSession();
  if (!session) {
    return {
      success: false,
      error: { code: "UNAUTHENTICATED", message: "Your session has expired. Sign in again." },
    };
  }
  try {
    await updateSetting(session, key, { value }, getSettingsDeps());
    for (const path of ["/settings", "/audit", "/requests/new"]) revalidatePath(path);
    return { success: true };
  } catch (error) {
    const known = isAppError(error) ? error : toAppError(error);
    if (known && known.status < 500) {
      return { success: false, error: { code: known.code, message: known.message } };
    }
    logger.error({ err: error, userId: session.userId }, "update setting action failed");
    return {
      success: false,
      error: { code: "INTERNAL_ERROR", message: "Something went wrong. Please try again." },
    };
  }
}
