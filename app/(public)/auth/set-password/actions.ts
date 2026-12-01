"use server";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { fromCookieJar } from "@/lib/auth/cookie-io";
import { getAuthProvider, NO_PROVIDER_SESSION } from "@/lib/auth/provider";
import { getSessionSecret } from "@/lib/auth/session-secret";
import { clearSessionCookies, completeSignIn } from "@/lib/auth/sign-in";
import {
  clientIp,
  isSignInThrottled,
  recordSignInFailure,
  signInKeys,
  THROTTLED_MESSAGE,
  UNAVAILABLE_MESSAGE,
} from "@/lib/auth/sign-in-throttle";
import { repository } from "@/lib/data/repositories";
import { logger } from "@/lib/logger";
import { needsSecondStep, parseCode, verifyAnyFactor } from "@/lib/mfa";
import { getRateLimitStore } from "@/lib/rate-limit";
import { SetPasswordSchema } from "@/lib/validation/auth";
import { signInIdleSeconds } from "@/lib/settings";

export type SetPasswordState = { error?: string };

/**
 * Step two of an invite or a password reset (TASK-024): the emailed link already gave
 * the browser a provider session (/auth/confirm). Set the password, then sign in as the
 * user linked to that identity by users.auth_user_id — or refuse if none is linked.
 */
export async function setPasswordAction(
  _prev: SetPasswordState,
  formData: FormData,
): Promise<SetPasswordState> {
  const provider = getAuthProvider();
  if (provider.name !== "supabase") return { error: "Password sign-in isn't enabled." };

  const parsed = SetPasswordSchema.safeParse({
    password: formData.get("password"),
    confirm: formData.get("confirm"),
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Invalid password." };

  const jar = await cookies();
  const io = fromCookieJar(jar);
  // TASK-046: a password RESET for someone with an authenticator app. The link gives an aal1
  // session and the provider refuses a password change at aal1 to them — so a code from the app
  // first (which also means a stolen reset link alone can't take the account over).
  const state = await provider.currentProviderState(io);
  if (state && state !== NO_PROVIDER_SESSION && state.hasVerifiedFactor && state.aal !== "aal2") {
    const codeError = await checkAuthenticatorCode(io, state.authUserId, formData.get("code"));
    if (codeError) return { error: codeError };
  }
  const result = await provider.setPassword(io, parsed.data.password);
  if (!result.ok) {
    return { error: "Your link has expired or the password was refused. Request a new link." };
  }

  const user = await repository.getUserByAuthUserId(result.authUserId);
  if (!user) {
    await provider.signOut(io);
    clearSessionCookies(jar);
    logger.warn({ authUserId: result.authUserId }, "password set, but provider user not linked");
    redirect("/login?error=not-linked");
  }
  if (!user.isActive) {
    // TASK-043 (AC3): HR deactivated this person — no session.
    await provider.signOut(io);
    clearSessionCookies(jar);
    logger.warn({ userId: user.id }, "password set, but user deactivated");
    redirect("/login?error=deactivated");
  }

  // TASK-046 (AC1): an invited HR Admin sets up an authenticator app before the first session.
  if (await needsSecondStep(provider, io, user.role)) redirect("/login/mfa");
  completeSignIn(jar, user, await signInIdleSeconds()); // TASK-040
  logger.info({ userId: user.id, role: user.role }, "password set; signed in");
  redirect("/dashboard");
}

/** The authenticator code on a reset: throttled like sign-in; null = verified (now aal2). */
async function checkAuthenticatorCode(
  io: ReturnType<typeof fromCookieJar>,
  authUserId: string,
  rawCode: FormDataEntryValue | null,
): Promise<string | null> {
  const user = await repository.getUserByAuthUserId(authUserId);
  const store = getRateLimitStore();
  const keys = signInKeys(
    user?.email ?? authUserId,
    clientIp(await headers(), process.env),
    getSessionSecret(),
  );
  try {
    if (await isSignInThrottled(store, keys, new Date())) return THROTTLED_MESSAGE;
  } catch (err) {
    logger.error({ event: "auth.signin_throttle_unavailable", err }, "rate limiter unavailable");
    return UNAVAILABLE_MESSAGE;
  }
  let code: string;
  try {
    code = parseCode(rawCode);
  } catch {
    return "Enter the 6-digit code from your authenticator app.";
  }
  const verified = await verifyAnyFactor(getAuthProvider(), io, code);
  if (verified.ok) return null;
  await recordSignInFailure(store, keys, new Date()).catch(() => {});
  return "That code didn't work. Check your authenticator app and try again.";
}
