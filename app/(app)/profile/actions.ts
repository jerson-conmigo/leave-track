"use server";

import { cookies, headers } from "next/headers";
import { isAppError } from "@/lib/api/errors";
import { fromCookieJar } from "@/lib/auth/cookie-io";
import { getAuthProvider } from "@/lib/auth/provider";
import { getSession } from "@/lib/auth/session";
import { getSessionSecret } from "@/lib/auth/session-secret";
import { clientIp } from "@/lib/auth/sign-in-throttle";
import type { ActionResult } from "@/lib/data/types";
import { logger } from "@/lib/logger";
import { changePassword, getProfileStore } from "@/lib/profile";
import { getRateLimitStore } from "@/lib/rate-limit";
import { signInIdleSeconds } from "@/lib/settings";

/** TASK-044 — change your own password (re-authentication; other sessions signed out). */
export async function changePasswordAction(input: unknown): Promise<ActionResult> {
  const session = await getSession();
  if (!session) {
    return {
      success: false,
      error: { code: "UNAUTHENTICATED", message: "Your session has expired. Sign in again." },
    };
  }
  try {
    const jar = await cookies();
    await changePassword(session, input, {
      store: getProfileStore(),
      provider: getAuthProvider(),
      io: fromCookieJar(jar),
      jar,
      rateLimit: getRateLimitStore(),
      ip: clientIp(await headers(), process.env),
      secret: getSessionSecret(),
      idleSeconds: await signInIdleSeconds(),
    });
    return { success: true };
  } catch (error) {
    if (isAppError(error) && error.status < 500) {
      return { success: false, error: { code: error.code, message: error.message } };
    }
    logger.error({ err: error, userId: session.userId }, "change password action failed");
    return {
      success: false,
      error: { code: "INTERNAL_ERROR", message: "Something went wrong. Please try again." },
    };
  }
}
