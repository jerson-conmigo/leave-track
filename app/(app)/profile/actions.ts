"use server";

import { revalidatePath } from "next/cache";
import { cookies, headers } from "next/headers";
import { AppError, isAppError } from "@/lib/api/errors";
import { fromCookieJar } from "@/lib/auth/cookie-io";
import { getAuthProvider } from "@/lib/auth/provider";
import { getSession } from "@/lib/auth/session";
import { getSessionSecret } from "@/lib/auth/session-secret";
import { clientIp } from "@/lib/auth/sign-in-throttle";
import { repository } from "@/lib/data/repositories";
import type { ActionResult } from "@/lib/data/types";
import { toAppError } from "@/lib/db/errors";
import {
  cancelIdentityChange,
  getIdentityChangeDeps,
  getIdentityChangeStore,
  requestIdentityChange,
  sendEmailConfirmation,
} from "@/lib/identity-changes";
import { logger } from "@/lib/logger";
import {
  confirmAuthenticatorEnrolment,
  getMfaAuditStore,
  removeAuthenticator,
  startAuthenticatorEnrolment,
  turnOffTwoStep,
} from "@/lib/mfa";
import type { MfaFormState, StartEnrolmentResult } from "@/lib/mfa/types";
import { getPhotoDeps, removePhoto, uploadPhoto } from "@/lib/photos";
import { MAX_PHOTO_BYTES } from "@/lib/photos/types";
import { PHOTO_SIZE_MESSAGE } from "@/lib/photos/validation";
import { changePassword, getProfileStore } from "@/lib/profile";
import { getRateLimitStore } from "@/lib/rate-limit";
import { signInIdleSeconds, twoStepAvailable } from "@/lib/settings";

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

// ── TASK-045 — identity changes and your photo ────────────────────────────────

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
    // The shell (avatar, name) is in the layout: refresh it too.
    revalidatePath("/", "layout");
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

/** Ask to change your email or your name (HR decides). */
export async function requestIdentityChangeAction(input: unknown): Promise<ActionResult> {
  return run("request identity change", async (s) => {
    const me = await repository.getUserById(s.userId);
    if (!me) throw new AppError("UNAUTHENTICATED", "Sign in to continue.");
    await requestIdentityChange(s, me, input, getIdentityChangeDeps());
  });
}

export async function cancelIdentityChangeAction(id: string): Promise<ActionResult> {
  return run("cancel identity change", (s) => cancelIdentityChange(s, id, getIdentityChangeDeps()));
}

/** After HR approved your email change: the provider emails the confirmation link(s). */
export async function sendEmailConfirmationAction(id: string): Promise<ActionResult> {
  return run("send email confirmation", async (s) =>
    sendEmailConfirmation(s, id, {
      store: getIdentityChangeStore(),
      provider: getAuthProvider(),
      io: fromCookieJar(await cookies()),
    }),
  );
}

/** Your own photo, or (from /users) anyone's if you're an HR Admin — form field `file`. */
export async function uploadPhotoAction(userId: string, form: FormData): Promise<ActionResult> {
  return run("upload photo", async (s) => {
    const file = form.get("file");
    if (!(file instanceof Blob)) throw new AppError("VALIDATION_ERROR", "Choose an image.");
    if (file.size > MAX_PHOTO_BYTES) throw new AppError("VALIDATION_ERROR", PHOTO_SIZE_MESSAGE);
    await uploadPhoto(s, userId, new Uint8Array(await file.arrayBuffer()), getPhotoDeps());
  });
}

export async function removePhotoAction(userId: string): Promise<ActionResult> {
  return run("remove photo", (s) => removePhoto(s, userId, getPhotoDeps()));
}

// ── TASK-046 — two-step verification (your authenticator apps) ───────────────

async function mfaDeps() {
  return {
    provider: getAuthProvider(),
    io: fromCookieJar(await cookies()),
    audit: getMfaAuditStore(),
    optInAllowed: twoStepAvailable, // TASK-063: HR's switch (HR Admins ignore it)
  };
}

const NO_SESSION = "Your session has expired. Sign in again.";

/** Start adding an authenticator app: the QR code and key to scan. */
export async function startAuthenticatorAction(): Promise<StartEnrolmentResult> {
  const session = await getSession();
  if (!session) return { ok: false, error: NO_SESSION };
  try {
    return { ok: true, enrolment: await startAuthenticatorEnrolment(session, await mfaDeps()) };
  } catch (error) {
    if (isAppError(error) && error.status < 500) return { ok: false, error: error.message };
    logger.error({ err: error, userId: session.userId }, "start authenticator action failed");
    return { ok: false, error: "Something went wrong. Please try again." };
  }
}

/** Finish adding it: the first code proves it works (audited; you're notified). */
export async function confirmAuthenticatorAction(
  _prev: MfaFormState,
  formData: FormData,
): Promise<MfaFormState> {
  const session = await getSession();
  if (!session) return { error: NO_SESSION };
  try {
    await confirmAuthenticatorEnrolment(
      session,
      { factorId: formData.get("factorId"), code: formData.get("code") },
      await mfaDeps(),
    );
    revalidatePath("/profile");
    return { done: true };
  } catch (error) {
    if (isAppError(error) && error.status < 500) return { error: error.message };
    logger.error({ err: error, userId: session.userId }, "confirm authenticator action failed");
    return { error: "Something went wrong. Please try again." };
  }
}

/** Remove one of your authenticator apps (an HR Admin keeps at least one). */
export async function removeAuthenticatorAction(factorId: string): Promise<ActionResult> {
  return run("remove authenticator", async (s) =>
    removeAuthenticator(s, factorId, await mfaDeps()),
  );
}

/** TASK-063 — turn two-step verification off (a code from your app proves it's you). */
export async function turnOffTwoStepAction(code: string): Promise<ActionResult> {
  return run("turn off two-step verification", async (s) => {
    await turnOffTwoStep(s, { code }, await mfaDeps());
  });
}
