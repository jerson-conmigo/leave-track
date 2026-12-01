import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { fromCookieJar } from "@/lib/auth/cookie-io";
import { SESSION_COOKIE } from "@/lib/auth/cookies";
import { totpSatisfied } from "@/lib/auth/mfa-policy";
import { getAuthProvider, NO_PROVIDER_SESSION } from "@/lib/auth/provider";
import { sessionPolicy } from "@/lib/auth/session-policy";
import { repository } from "@/lib/data/repositories";
import type { Role } from "@/lib/data/types";

export type Session = {
  userId: string;
  role: Role;
  name: string;
  email: string;
  managerId: string | null;
};

/**
 * Resolve the current session from the SIGNED session cookie (TASK-023). Returns null
 * when the cookie is missing, forged, tampered or expired, or when it disagrees with
 * the user directory. Authorization always comes from the database row, never from the
 * token. Memoised per request. Server components call this directly — no Context.
 */
export const getSession = cache(async (): Promise<Session | null> => {
  const jar = await cookies();
  const provider = getAuthProvider();
  const claims = provider.readSessionToken(jar.get(SESSION_COOKIE)?.value);
  if (!claims) return null;

  // Supabase Auth (TASK-024): the provider session must ALSO be live — checked with the
  // Auth server, so a signed-out session is rejected — and linked by users.auth_user_id
  // to the same user this token names.
  const providerState = await provider.currentProviderState(fromCookieJar(jar));
  if (providerState === null) return null; // signed out, revoked or unreachable: fail closed
  if (providerState !== NO_PROVIDER_SESSION) {
    const linked = await repository.getUserByAuthUserId(providerState.authUserId);
    if (linked?.id !== claims.uid) return null; // unlinked, or another user's token
  }

  const user = await repository.getUserById(claims.uid);
  // A role changed since sign-in invalidates the session (AC1: the change takes effect on the
  // next request — they sign in again with the new role), and so does deactivation (TASK-043
  // AC3, checked on every request).
  if (!user || !user.isActive || user.role !== claims.role) return null;
  // TASK-044 (AC2): a password change signs out every session started before it (whole
  // seconds — the session it was changed from is re-issued with a fresh iat).
  if (
    user.sessionsValidAfter &&
    claims.iat < Math.floor(Date.parse(user.sessionsValidAfter) / 1000)
  ) {
    return null;
  }
  // TASK-046 (AC1): an HR Admin — or anyone with an authenticator app — needs a provider session
  // that verified a TOTP code (aal2), on EVERY request, whichever path minted the session. The
  // mock adapter has no provider session (demo sign-in, refused when deployed): nothing to check.
  if (providerState !== NO_PROVIDER_SESSION && !totpSatisfied(user.role, providerState)) {
    return null;
  }

  return {
    userId: user.id,
    role: user.role,
    name: user.name,
    email: user.email,
    managerId: user.managerId,
  };
});

/** What the client idle warning needs (TASK-025). Times are epoch SECONDS. */
export type SessionTiming = {
  /** When the session ends without further activity (never after absoluteExpiresAt). */
  idleExpiresAt: number;
  /** The 8-hour absolute limit — no activity can move it. */
  absoluteExpiresAt: number;
  idleTimeoutSeconds: number;
  warningSeconds: number;
  heartbeatIntervalSeconds: number;
};

/**
 * Timing of the CURRENT session, for the idle warning and the heartbeat response. Read only —
 * the cookie is renewed by proxy.ts. `activityAt` is when the server last counted activity
 * (proxy.ts renews `lat` on this very request when needed, so callers pass "now").
 * Call after getSession() has authenticated the request; null without a valid token.
 */
export async function getSessionTiming(
  activityAt: number = Math.floor(Date.now() / 1000),
): Promise<SessionTiming | null> {
  const claims = getAuthProvider().readSessionToken((await cookies()).get(SESSION_COOKIE)?.value);
  if (!claims) return null;
  const policy = sessionPolicy();
  const idleSeconds = claims.idl ?? policy.idleSeconds; // TASK-040: fixed at sign-in
  return {
    idleExpiresAt: Math.min(Math.max(claims.lat, activityAt) + idleSeconds, claims.exp),
    absoluteExpiresAt: claims.exp,
    idleTimeoutSeconds: idleSeconds,
    warningSeconds: policy.warningSeconds,
    heartbeatIntervalSeconds: policy.heartbeatIntervalSeconds,
  };
}

export async function requireSession(): Promise<Session> {
  const session = await getSession();
  if (!session) redirect("/login");
  return session;
}

/** Defense in depth behind proxy.ts — call at the top of role-gated pages. */
export async function requireRole(...roles: Role[]): Promise<Session> {
  const session = await requireSession();
  if (!roles.includes(session.role)) redirect("/forbidden");
  return session;
}
