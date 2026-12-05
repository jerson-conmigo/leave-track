"use server";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { fromCookieJar } from "@/lib/auth/cookie-io";
import type { StartEnrolmentResult } from "@/lib/mfa/types";
import { getAuthProvider } from "@/lib/auth/provider";
import { safeRedirectPath } from "@/lib/auth/roles";
import { getSessionSecret } from "@/lib/auth/session-secret";
import { clearSessionCookies } from "@/lib/auth/sign-in";
import { clientIp } from "@/lib/auth/sign-in-throttle";
import { repository } from "@/lib/data/repositories";
import { completeSignInStep, getMfaAuditStore, startSignInEnrolment } from "@/lib/mfa";
import type { PendingSignIn } from "@/lib/mfa/service";
import { getRateLimitStore } from "@/lib/rate-limit";
import { signInIdleSeconds } from "@/lib/settings";

export type MfaStepState = { error?: string };

const findByAuthUserId = (id: string) => repository.getUserByAuthUserId(id);

/** Where a pending sign-in that can't continue goes (the provider session is ended first). */
async function restart(reason: (PendingSignIn & { ok: false })["reason"]): Promise<never> {
  const jar = await cookies();
  await getAuthProvider().signOut(fromCookieJar(jar));
  clearSessionCookies(jar);
  redirect(
    reason === "not-linked"
      ? "/login?error=not-linked"
      : reason === "deactivated"
        ? "/login?error=deactivated"
        : "/login?error=mfa-expired",
  );
}

/**
 * TASK-046 — the authenticator step of signing in: the code (and, on first use, the factor being
 * set up) → the app session. Everything else is re-derived on the server.
 */
export async function verifyMfaAction(
  _prev: MfaStepState,
  formData: FormData,
): Promise<MfaStepState> {
  const provider = getAuthProvider();
  if (provider.name !== "supabase") return { error: "Two-step verification isn't enabled." };
  const jar = await cookies();
  const result = await completeSignInStep(
    { code: formData.get("code"), factorId: formData.get("factorId") ?? undefined },
    {
      provider,
      io: fromCookieJar(jar),
      jar,
      audit: getMfaAuditStore(),
      rateLimit: getRateLimitStore(),
      ip: clientIp(await headers(), process.env),
      secret: getSessionSecret(),
      idleSeconds: await signInIdleSeconds(), // TASK-040
      findByAuthUserId,
    },
  );
  if (result.ok) {
    const next = formData.get("next");
    redirect(safeRedirectPath(typeof next === "string" ? next : undefined));
  }
  if ("restart" in result) return restart(result.restart.reason);
  return { error: result.error };
}

/** First use (an HR Admin without an authenticator app): a QR code and secret to scan. */
export async function startSignInEnrolmentAction(): Promise<StartEnrolmentResult> {
  const provider = getAuthProvider();
  if (provider.name !== "supabase")
    return { ok: false, error: "Two-step verification isn't enabled." };
  const started = await startSignInEnrolment({
    provider,
    io: fromCookieJar(await cookies()),
    findByAuthUserId,
  });
  if (started.ok) return started;
  if ("restart" in started) return restart(started.restart.reason);
  return { ok: false, error: started.error };
}

/** "Use a different account": end the half-finished sign-in. */
export async function cancelMfaAction(): Promise<void> {
  const jar = await cookies();
  await getAuthProvider().signOut(fromCookieJar(jar));
  clearSessionCookies(jar);
  redirect("/login");
}
