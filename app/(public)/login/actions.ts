"use server";

import { getIdentityChangeStore, reconcileSignInEmail } from "@/lib/identity-changes";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { fromCookieJar } from "@/lib/auth/cookie-io";
import { getAuthProvider } from "@/lib/auth/provider";
import { MAX_REDIRECT_LENGTH, safeRedirectPath } from "@/lib/auth/roles";
import { getSessionSecret } from "@/lib/auth/session-secret";
import {
  clientIp,
  isSignInThrottled,
  recordSignInFailure,
  recordSignInSuccess,
  signInKeys,
  THROTTLED_MESSAGE,
  UNAVAILABLE_MESSAGE,
} from "@/lib/auth/sign-in-throttle";
import {
  clearSessionCookies,
  completeSignIn,
  DEACTIVATED_MESSAGE,
  NOT_LINKED_MESSAGE,
} from "@/lib/auth/sign-in";
import { repository } from "@/lib/data/repositories";
import { logger } from "@/lib/logger";
import { needsSecondStep } from "@/lib/mfa";
import { getRateLimitStore } from "@/lib/rate-limit";
import { signInIdleSeconds } from "@/lib/settings";

export type LoginState = { error?: string };

const BAD_CREDENTIALS_MESSAGE = "Email or password is incorrect.";

// Over-long values are dropped (not an error) so sign-in never fails because of `next`.
const next = z
  .string()
  .optional()
  .transform((v) => (v && v.length <= MAX_REDIRECT_LENGTH ? v : undefined));

/**
 * ⚠️ MOCK SIGN-IN (dev/test only; refused in deployed environments by lib/env.ts) —
 * accepts ANY email/password; no credentials are checked. Picks a seeded user and sets
 * a SIGNED session cookie through the auth port (TASK-023, ADR-LeaveTrack-E004).
 * Refused outright unless AUTH_PROVIDER=mock, so it can never bypass Supabase Auth.
 */
const MockLoginSchema = z.object({
  userId: z.uuid({ error: "Choose who to sign in as." }),
  next,
});

export async function loginAction(_prev: LoginState, formData: FormData): Promise<LoginState> {
  if (getAuthProvider().name !== "mock") return { error: "Sign in with your email and password." };

  const parsed = MockLoginSchema.safeParse({
    userId: formData.get("userId"),
    next: formData.get("next") ?? undefined,
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Invalid sign-in." };

  const user = await repository.getUserById(parsed.data.userId);
  if (!user) return { error: "That account doesn't exist." };
  if (!user.isActive) return { error: DEACTIVATED_MESSAGE }; // TASK-043 (AC3)

  completeSignIn(await cookies(), user, await signInIdleSeconds()); // TASK-040
  logger.info({ userId: user.id, role: user.role }, "mock sign-in");
  redirect(safeRedirectPath(parsed.data.next));
}

/**
 * Supabase Auth sign-in (TASK-024). The provider checks the password; the users row is
 * found ONLY by users.auth_user_id (set when HR invited the person) — never by email.
 */
const PasswordLoginSchema = z.object({
  email: z.email({ error: "Enter your work email." }).max(320),
  password: z.string().min(1, { error: "Enter your password." }).max(1024),
  next,
});

export async function passwordLoginAction(
  _prev: LoginState,
  formData: FormData,
): Promise<LoginState> {
  const provider = getAuthProvider();
  if (provider.name !== "supabase") return { error: "Password sign-in isn't enabled." };

  const parsed = PasswordLoginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
    next: formData.get("next") ?? undefined,
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Invalid sign-in." };

  // TASK-025: throttle failed sign-ins per account and per IP, checked BEFORE the provider is
  // contacted. Same answer whether or not the account exists. Fails closed.
  const store = getRateLimitStore();
  const keys = signInKeys(
    parsed.data.email,
    clientIp(await headers(), process.env),
    getSessionSecret(),
  );
  try {
    if (await isSignInThrottled(store, keys, new Date())) {
      logger.warn({ event: "auth.signin_throttled" }, "sign-in refused: too many failures");
      return { error: THROTTLED_MESSAGE };
    }
  } catch (err) {
    logger.error({ event: "auth.signin_throttle_unavailable", err }, "rate limiter unavailable");
    return { error: UNAVAILABLE_MESSAGE };
  }

  const jar = await cookies();
  const io = fromCookieJar(jar);
  const result = await provider.signInWithPassword(io, parsed.data.email, parsed.data.password);
  if (!result.ok) {
    await recordSignInFailure(store, keys, new Date()).catch((err: unknown) =>
      logger.error({ event: "auth.signin_throttle_unavailable", err }, "failure not recorded"),
    );
    return { error: BAD_CREDENTIALS_MESSAGE };
  }
  return finishFirstFactor(jar, result.authUserId, parsed.data.email, keys, parsed.data.next);
}

/**
 * After the provider accepted a FIRST factor (password or emailed code): find the user ONLY by
 * users.auth_user_id, refuse unlinked or deactivated people (never leaving a session behind),
 * then either mint the app session or — TASK-046 — send them to the authenticator step first.
 */
async function finishFirstFactor(
  jar: Awaited<ReturnType<typeof cookies>>,
  authUserId: string,
  typedEmail: string,
  keys: ReturnType<typeof signInKeys>,
  nextPath: string | undefined,
): Promise<LoginState> {
  const provider = getAuthProvider();
  const io = fromCookieJar(jar);
  const store = getRateLimitStore();
  const user = await repository.getUserByAuthUserId(authUserId);
  if (!user) {
    // Valid credentials, but no LeaveTrack user is linked: never leave a session behind.
    await provider.signOut(io);
    clearSessionCookies(jar);
    logger.warn({ authUserId }, "sign-in refused: provider user not linked");
    return { error: NOT_LINKED_MESSAGE };
  }
  if (!user.isActive) {
    // TASK-043 (AC3): valid credentials, but HR deactivated this person.
    await provider.signOut(io);
    clearSessionCookies(jar);
    logger.warn({ userId: user.id }, "sign-in refused: user deactivated");
    return { error: DEACTIVATED_MESSAGE };
  }

  // TASK-045: a confirmed email change whose sync didn't happen (never fails the sign-in).
  await reconcileSignInEmail(user, typedEmail, getIdentityChangeStore());
  await recordSignInSuccess(store, keys).catch((err: unknown) =>
    logger.error({ event: "auth.signin_throttle_unavailable", err }, "failures not cleared"),
  );
  // TASK-046 (AC1): HR Admins, and anyone with an authenticator app, enter a code first. No app
  // session is minted until then — and getSession refuses one without it anyway.
  if (await needsSecondStep(provider, io, user.role)) {
    logger.info({ userId: user.id }, "sign-in: authenticator code required");
    clearSessionCookies(jar);
    redirect(mfaStepUrl(nextPath));
  }
  completeSignIn(jar, user, await signInIdleSeconds()); // TASK-040
  logger.info({ userId: user.id, role: user.role }, "sign-in");
  redirect(safeRedirectPath(nextPath));
}

/** /login/mfa, carrying a SAFE `next` (re-validated there too). */
function mfaStepUrl(nextPath: string | undefined): string {
  const target = safeRedirectPath(nextPath);
  return target === "/dashboard" ? "/login/mfa" : `/login/mfa?next=${encodeURIComponent(target)}`;
}

// ── TASK-046 — sign in with an emailed one-time code ──────────────────────────

export type EmailCodeState = { error?: string; sentTo?: string };

const CODE_SENT_FORMAT = "Enter the 6-digit code from the email.";
const WRONG_EMAIL_CODE_MESSAGE =
  "That code is wrong or has expired. Check the email, or send a new code.";

const SendCodeSchema = z.object({
  email: z.email({ error: "Enter your work email." }).max(320),
});
const VerifyCodeSchema = z.object({
  email: z.email({ error: "Enter your work email." }).max(320),
  code: z
    .string({ error: CODE_SENT_FORMAT })
    .transform((v) => v.replace(/\s+/g, ""))
    .pipe(z.string().regex(/^\d{6}$/, { error: CODE_SENT_FORMAT })),
  next,
});

/** Throttle check before the provider is contacted (fails closed), as for passwords. */
async function emailThrottle(
  email: string,
): Promise<{ keys: ReturnType<typeof signInKeys>; error?: string }> {
  const keys = signInKeys(email, clientIp(await headers(), process.env), getSessionSecret());
  try {
    if (await isSignInThrottled(getRateLimitStore(), keys, new Date())) {
      logger.warn({ event: "auth.signin_throttled" }, "sign-in code refused: too many attempts");
      return { keys, error: THROTTLED_MESSAGE };
    }
  } catch (err) {
    logger.error({ event: "auth.signin_throttle_unavailable", err }, "rate limiter unavailable");
    return { keys, error: UNAVAILABLE_MESSAGE };
  }
  return { keys };
}

/**
 * Step 1: email a code. The answer is the same whether or not the address belongs to anyone
 * (no account enumeration), and the provider never creates an identity (no self-registration).
 * Each send counts as an attempt in the sign-in throttle, so codes can't be sprayed.
 */
export async function sendEmailCodeAction(
  _prev: EmailCodeState,
  formData: FormData,
): Promise<EmailCodeState> {
  const provider = getAuthProvider();
  if (provider.name !== "supabase") return { error: "Sign-in codes aren't enabled." };
  const parsed = SendCodeSchema.safeParse({ email: formData.get("email") });
  if (!parsed.success)
    return { error: parsed.error.issues[0]?.message ?? "Enter your work email." };

  const { keys, error } = await emailThrottle(parsed.data.email);
  if (error) return { error };
  await provider.sendEmailCode(parsed.data.email);
  await recordSignInFailure(getRateLimitStore(), keys, new Date()).catch((err: unknown) =>
    logger.error({ event: "auth.signin_throttle_unavailable", err }, "code send not recorded"),
  );
  logger.info({ event: "auth.signin_code_requested" }, "sign-in code requested");
  return { sentTo: parsed.data.email };
}

/** Step 2: the code (single use, expires — enforced by the provider) signs in like a password. */
export async function verifyEmailCodeAction(
  _prev: EmailCodeState,
  formData: FormData,
): Promise<EmailCodeState> {
  const provider = getAuthProvider();
  if (provider.name !== "supabase") return { error: "Sign-in codes aren't enabled." };
  const parsed = VerifyCodeSchema.safeParse({
    email: formData.get("email"),
    code: formData.get("code"),
    next: formData.get("next") ?? undefined,
  });
  const email =
    typeof formData.get("email") === "string" ? String(formData.get("email")) : undefined;
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? CODE_SENT_FORMAT, sentTo: email };
  }

  const { keys, error } = await emailThrottle(parsed.data.email);
  if (error) return { error, sentTo: parsed.data.email };

  const jar = await cookies();
  const result = await provider.verifyEmailCode(
    fromCookieJar(jar),
    parsed.data.email,
    parsed.data.code,
  );
  if (!result.ok) {
    await recordSignInFailure(getRateLimitStore(), keys, new Date()).catch((err: unknown) =>
      logger.error({ event: "auth.signin_throttle_unavailable", err }, "failure not recorded"),
    );
    return { error: WRONG_EMAIL_CODE_MESSAGE, sentTo: parsed.data.email };
  }
  const outcome = await finishFirstFactor(
    jar,
    result.authUserId,
    parsed.data.email,
    keys,
    parsed.data.next,
  );
  return { ...outcome, sentTo: parsed.data.email };
}

/**
 * TASK-025: the idle warning's sign-out (timer ran out, "Log out", or the 8-hour limit). Same
 * as logoutAction but WITHOUT a redirect: the client then goes to /login?reason=…, which also
 * works when the server already ended the session (proxy.ts refuses the request then).
 */
export async function endSessionAction(): Promise<void> {
  const jar = await cookies();
  await getAuthProvider().signOut(fromCookieJar(jar));
  clearSessionCookies(jar);
}

export async function logoutAction(): Promise<void> {
  const jar = await cookies();
  // Revoke the provider session on the Auth server (AC3), then drop our cookies.
  await getAuthProvider().signOut(fromCookieJar(jar));
  clearSessionCookies(jar);
  redirect("/login");
}
