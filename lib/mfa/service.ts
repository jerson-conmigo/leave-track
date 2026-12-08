import { z } from "zod";
import { AppError } from "@/lib/api/errors";
import type { CookieIO } from "@/lib/auth/cookie-io";
import { requiresTotp, totpSatisfied } from "@/lib/auth/mfa-policy";
import {
  type AuthProvider,
  type MfaResult,
  NO_PROVIDER_SESSION,
  type ProviderState,
  type TotpEnrolment,
  type TotpFactor,
} from "@/lib/auth/provider";
import { completeSignIn } from "@/lib/auth/sign-in";
import {
  isSignInThrottled,
  recordSignInFailure,
  recordSignInSuccess,
  signInKeys,
  THROTTLED_MESSAGE,
  UNAVAILABLE_MESSAGE,
} from "@/lib/auth/sign-in-throttle";
import type { Role, User } from "@/lib/data/types";
import { logger } from "@/lib/logger";
import type { MfaAuditStore, MfaTargetStore } from "@/lib/mfa/store";
import type { RateLimitStore } from "@/lib/rate-limit/store";

/**
 * TASK-046 (US-14) — two-step verification with an authenticator app (TOTP).
 *
 * Supabase Auth keeps the authenticator apps and checks the codes; this module decides WHEN a code
 * is needed (lib/auth/mfa-policy.ts), drives the sign-in step, and audits + notifies every change.
 * getSession enforces the rule on every request — this module only gets people through it.
 */

export const CODE_FORMAT_MESSAGE = "Enter the 6-digit code from your authenticator app.";
export const WRONG_CODE_MESSAGE =
  "That code didn't work. Check your authenticator app and try again.";
export const LAST_FACTOR_MESSAGE =
  "HR Admins must keep at least one authenticator app. Add another one before removing this one.";
const UNSUPPORTED_MESSAGE = "Two-step verification isn't available with demo sign-in.";

/** Six digits; spaces (as authenticator apps display them) are ignored. */
const CodeSchema = z
  .string({ error: CODE_FORMAT_MESSAGE })
  .transform((s) => s.replace(/\s+/g, ""))
  .pipe(z.string().regex(/^\d{6}$/, { error: CODE_FORMAT_MESSAGE }));

/** Provider factor ids are UUIDs. */
const FactorIdSchema = z.uuid({ error: "That authenticator app wasn't found." });

export function parseCode(raw: unknown): string {
  const parsed = CodeSchema.safeParse(raw);
  if (!parsed.success) throw new AppError("VALIDATION_ERROR", CODE_FORMAT_MESSAGE);
  return parsed.data;
}

export function parseFactorId(raw: unknown): string {
  const parsed = FactorIdSchema.safeParse(raw);
  if (!parsed.success)
    throw new AppError("VALIDATION_ERROR", "That authenticator app wasn't found.");
  return parsed.data;
}

/**
 * Check a code against EVERY verified authenticator app of the session's identity (someone may
 * have one on a phone and one on a tablet). Stops at the first match.
 */
export async function verifyAnyFactor(
  provider: AuthProvider,
  io: CookieIO,
  code: string,
): Promise<MfaResult> {
  const factors = await provider.listTotpFactors(io);
  if (!factors || factors.length === 0) return { ok: false, reason: "refused" };
  let last: MfaResult = { ok: false, reason: "wrong_code" };
  for (const f of factors) {
    last = await provider.verifyTotp(io, f.id, code);
    if (last.ok) return last;
  }
  return last;
}

/**
 * After a FIRST factor (password, emailed code, password set from a link): must the person also
 * enter an authenticator code before the app session is minted? No provider session at all
 * (null) is not a second step: getSession refuses that session anyway.
 */
export async function needsSecondStep(
  provider: AuthProvider,
  io: CookieIO,
  role: Role,
): Promise<boolean> {
  const state = await provider.currentProviderState(io);
  if (state === null || state === NO_PROVIDER_SESSION) return false;
  return !totpSatisfied(role, state);
}

// ── The sign-in step (/login/mfa) ────────────────────────────────────────────

export type PendingSignIn =
  | { ok: true; user: User; state: ProviderState }
  | { ok: false; reason: "no-session" | "not-linked" | "deactivated" };

/**
 * Who is half-way through signing in: re-derived from the LIVE provider session (aal1) every
 * time — never from a form field or a cookie of ours — and matched by users.auth_user_id.
 */
export async function resolvePendingSignIn(
  provider: AuthProvider,
  io: CookieIO,
  findByAuthUserId: (authUserId: string) => Promise<User | null>,
): Promise<PendingSignIn> {
  const state = await provider.currentProviderState(io);
  if (state === null || state === NO_PROVIDER_SESSION) return { ok: false, reason: "no-session" };
  const user = await findByAuthUserId(state.authUserId);
  if (!user) return { ok: false, reason: "not-linked" };
  if (!user.isActive) return { ok: false, reason: "deactivated" };
  return { ok: true, user, state };
}

export type SignInStepDeps = {
  provider: AuthProvider;
  io: CookieIO;
  /** Where the session cookie is written (completeSignIn). */
  jar: Parameters<typeof completeSignIn>[0];
  audit: MfaAuditStore;
  rateLimit: RateLimitStore;
  ip: string;
  secret: string;
  idleSeconds: number;
  findByAuthUserId: (authUserId: string) => Promise<User | null>;
  now?: Date;
};

export type SignInStepResult =
  | { ok: true; user: User }
  | { ok: false; error: string }
  | { ok: false; restart: PendingSignIn & { ok: false } };

/** Throttle check shared by every code entry (fails closed). */
async function throttled(deps: SignInStepDeps, email: string, now: Date): Promise<string | null> {
  const keys = signInKeys(email, deps.ip, deps.secret);
  try {
    if (await isSignInThrottled(deps.rateLimit, keys, now)) return THROTTLED_MESSAGE;
  } catch (err) {
    logger.error({ event: "auth.signin_throttle_unavailable", err }, "rate limiter unavailable");
    return UNAVAILABLE_MESSAGE;
  }
  return null;
}

/**
 * Verify the authenticator code of a pending sign-in, then mint the app session.
 *  - `factorId` given: FIRST-USE enrolment (an HR Admin without an authenticator app yet, AC1);
 *    refused once the identity already has a verified one — then a code from it is required.
 *  - otherwise: a code from any of the person's authenticator apps.
 * Wrong codes count as failed sign-ins (shared throttle, TASK-025).
 */
export async function completeSignInStep(
  input: { code: unknown; factorId?: unknown },
  deps: SignInStepDeps,
): Promise<SignInStepResult> {
  const now = deps.now ?? new Date();
  const pending = await resolvePendingSignIn(deps.provider, deps.io, deps.findByAuthUserId);
  if (!pending.ok) return { ok: false, restart: pending };
  const { user, state } = pending;

  const limited = await throttled(deps, user.email, now);
  if (limited) return { ok: false, error: limited };

  const code = CodeSchema.safeParse(input.code);
  if (!code.success) return { ok: false, error: CODE_FORMAT_MESSAGE };

  const enrolling =
    input.factorId !== undefined && input.factorId !== null && input.factorId !== "";
  let result: MfaResult;
  if (enrolling) {
    const factorId = FactorIdSchema.safeParse(input.factorId);
    if (!factorId.success || state.hasVerifiedFactor || !requiresTotp(user.role, state)) {
      return { ok: false, error: "Start the set-up again." };
    }
    result = await deps.provider.verifyTotp(deps.io, factorId.data, code.data);
  } else {
    result = await verifyAnyFactor(deps.provider, deps.io, code.data);
  }

  const keys = signInKeys(user.email, deps.ip, deps.secret);
  if (!result.ok) {
    await recordSignInFailure(deps.rateLimit, keys, now).catch((err: unknown) =>
      logger.error({ event: "auth.signin_throttle_unavailable", err }, "failure not recorded"),
    );
    logger.warn({ event: "auth.mfa_code_refused", userId: user.id }, "authenticator code refused");
    return { ok: false, error: WRONG_CODE_MESSAGE };
  }

  // Belt and braces: the provider session must now satisfy the rule getSession enforces.
  if (await needsSecondStep(deps.provider, deps.io, user.role)) {
    return { ok: false, error: WRONG_CODE_MESSAGE };
  }
  await recordSignInSuccess(deps.rateLimit, keys).catch(() => {});
  if (enrolling) await deps.audit.record({ userId: user.id, actorId: user.id, change: "enrolled" });
  completeSignIn(deps.jar, user, deps.idleSeconds);
  logger.info({ userId: user.id, role: user.role, enrolled: enrolling }, "sign-in (two-step)");
  return { ok: true, user };
}

/** First-use set-up during sign-in: only for someone who must have one and has none yet. */
export async function startSignInEnrolment(
  deps: Pick<SignInStepDeps, "provider" | "io" | "findByAuthUserId">,
): Promise<
  | { ok: true; enrolment: TotpEnrolment }
  | { ok: false; restart: PendingSignIn & { ok: false } }
  | { ok: false; error: string }
> {
  const pending = await resolvePendingSignIn(deps.provider, deps.io, deps.findByAuthUserId);
  if (!pending.ok) return { ok: false, restart: pending };
  if (pending.state.hasVerifiedFactor || !requiresTotp(pending.user.role, pending.state)) {
    return { ok: false, error: "Use the authenticator app you already set up." };
  }
  const started = await deps.provider.enrolTotp(deps.io);
  if (!started.ok) {
    return { ok: false, error: "We couldn't start the set-up. Try again in a moment." };
  }
  return { ok: true, enrolment: started.enrolment };
}

// ── Profile: your own authenticator apps ─────────────────────────────────────

export type MfaDeps = {
  provider: AuthProvider;
  io: CookieIO;
  audit: MfaAuditStore;
  /**
   * TASK-063: has HR allowed Employees and Managers to add an authenticator app themselves?
   * Read when a set-up starts or finishes — never per request. HR Admins ignore it.
   */
  optInAllowed: () => Promise<boolean>;
};

export const NOT_ALLOWED_MESSAGE =
  "HR hasn't turned on two-step verification yet. Ask HR if you'd like to use it.";

/** An HR Admin always may; everyone else only while HR allows it (TASK-063). New set-ups only. */
async function requireOptIn(me: { role: Role }, deps: MfaDeps): Promise<void> {
  if (me.role === "hr_admin") return;
  if (!(await deps.optInAllowed())) throw new AppError("FORBIDDEN", NOT_ALLOWED_MESSAGE);
}

function requireRealProvider(provider: AuthProvider): void {
  if (provider.name !== "supabase") throw new AppError("VALIDATION_ERROR", UNSUPPORTED_MESSAGE);
}

export async function listMyAuthenticators(deps: MfaDeps): Promise<TotpFactor[] | null> {
  if (deps.provider.name !== "supabase") return null;
  return deps.provider.listTotpFactors(deps.io);
}

export async function startAuthenticatorEnrolment(
  me: { role: Role },
  deps: MfaDeps,
): Promise<TotpEnrolment> {
  requireRealProvider(deps.provider);
  await requireOptIn(me, deps);
  const started = await deps.provider.enrolTotp(deps.io);
  if (!started.ok) {
    throw new AppError("CONFLICT", "We couldn't start the set-up. Try again in a moment.");
  }
  return started.enrolment;
}

/** Finish adding an authenticator app from Profile: the code proves the app was set up. */
export async function confirmAuthenticatorEnrolment(
  me: { userId: string; role: Role },
  input: { factorId: unknown; code: unknown },
  deps: MfaDeps,
): Promise<void> {
  requireRealProvider(deps.provider);
  await requireOptIn(me, deps); // HR may have switched it off since the set-up started
  const factorId = parseFactorId(input.factorId);
  const code = parseCode(input.code);
  const result = await deps.provider.verifyTotp(deps.io, factorId, code);
  if (!result.ok) {
    throw new AppError(
      "VALIDATION_ERROR",
      result.reason === "wrong_code" ? WRONG_CODE_MESSAGE : "Start the set-up again.",
    );
  }
  await deps.audit.record({ userId: me.userId, actorId: me.userId, change: "enrolled" });
  logger.info({ event: "auth.mfa_enrolled", userId: me.userId }, "authenticator app added");
}

/** Remove one of your authenticator apps. An HR Admin always keeps at least one (AC1). */
export async function removeAuthenticator(
  me: { userId: string; role: Role },
  rawFactorId: unknown,
  deps: MfaDeps,
): Promise<void> {
  requireRealProvider(deps.provider);
  const factorId = parseFactorId(rawFactorId);
  const factors = await deps.provider.listTotpFactors(deps.io);
  if (!factors) throw new AppError("UNAUTHENTICATED", "Your session has expired. Sign in again.");
  if (!factors.some((f) => f.id === factorId)) {
    throw new AppError("NOT_FOUND", "That authenticator app wasn't found.");
  }
  if (me.role === "hr_admin" && factors.length <= 1) {
    throw new AppError("CONFLICT", LAST_FACTOR_MESSAGE);
  }
  const result = await deps.provider.removeTotp(deps.io, factorId);
  if (!result.ok) {
    throw new AppError("CONFLICT", "We couldn't remove it. Sign in again, then try once more.");
  }
  await deps.audit.record({ userId: me.userId, actorId: me.userId, change: "removed" });
  logger.info({ event: "auth.mfa_removed", userId: me.userId }, "authenticator app removed");
}

/**
 * TASK-063 — "turn off two-step verification": remove every one of your authenticator apps, after
 * proving you hold one (a code from it). Always allowed for Employees and Managers (whatever HR's
 * switch says); never for an HR Admin, who must keep one. Each removal is audited and notified.
 *
 * ORDER MATTERS (probed on GoTrue): removing the app THIS session verified with downgrades the
 * session to aal1, after which the provider refuses to remove any other. The code tells us which
 * app that is, so it goes last.
 */
export async function turnOffTwoStep(
  me: { userId: string; role: Role },
  input: { code: unknown },
  deps: MfaDeps,
): Promise<{ removed: number }> {
  requireRealProvider(deps.provider);
  if (me.role === "hr_admin") throw new AppError("CONFLICT", LAST_FACTOR_MESSAGE);
  const code = parseCode(input.code);
  const factors = await deps.provider.listTotpFactors(deps.io);
  if (!factors) throw new AppError("UNAUTHENTICATED", "Your session has expired. Sign in again.");
  if (factors.length === 0) return { removed: 0 };

  let usedId: string | null = null;
  for (const f of factors) {
    if ((await deps.provider.verifyTotp(deps.io, f.id, code)).ok) {
      usedId = f.id;
      break;
    }
  }
  if (!usedId) throw new AppError("VALIDATION_ERROR", WRONG_CODE_MESSAGE);

  const ordered = [
    ...factors.filter((f) => f.id !== usedId),
    ...factors.filter((f) => f.id === usedId),
  ];
  for (const f of ordered) await removeAuthenticator(me, f.id, deps);
  return { removed: factors.length };
}

// ── HR: reset someone's lost authenticator (TASK-064) ────────────────────────

export type MfaResetDeps = {
  /** NOT the HR Admin's own session: the provider here is only asked whether sign-in is real. */
  providerName: AuthProvider["name"];
  targets: MfaTargetStore;
  audit: MfaAuditStore;
  /** The provider's admin API (lib/mfa/admin-factors.ts) — the only use of the service-role key. */
  listFactors: (authUserId: string) => Promise<{ id: string }[]>;
  deleteFactor: (authUserId: string, factorId: string) => Promise<void>;
};

export const RESET_NOT_LINKED_MESSAGE =
  "That person hasn't signed in yet (invite pending), so there is nothing to reset.";

/**
 * An HR Admin removes every authenticator app of ANOTHER person who lost them all. Never your own
 * (another HR Admin must do it; the operator CLI is the break-glass path), never by anyone else.
 * Order: delete the apps first and stop on a provider failure; only then audit (actor = the HR
 * Admin), notify and sign the person out everywhere — one transaction in the store.
 */
export async function resetAuthenticator(
  me: { userId: string; role: Role },
  targetUserId: unknown,
  deps: MfaResetDeps,
): Promise<{ removed: number }> {
  if (me.role !== "hr_admin") {
    throw new AppError("FORBIDDEN", "Only HR Admins can reset two-step verification.");
  }
  const id = z.uuid().safeParse(targetUserId);
  if (!id.success) throw new AppError("NOT_FOUND", "That user doesn't exist.");
  if (id.data === me.userId) {
    throw new AppError(
      "FORBIDDEN",
      "You can't reset your own two-step verification. Ask another HR Admin.",
    );
  }
  if (deps.providerName !== "supabase") throw new AppError("VALIDATION_ERROR", UNSUPPORTED_MESSAGE);
  const target = await deps.targets.findTarget(id.data);
  if (!target) throw new AppError("NOT_FOUND", "That user doesn't exist.");
  if (!target.authUserId) throw new AppError("CONFLICT", RESET_NOT_LINKED_MESSAGE);

  const factors = await deps.listFactors(target.authUserId);
  for (const f of factors) await deps.deleteFactor(target.authUserId, f.id);
  await deps.audit.record({ userId: target.id, actorId: me.userId, change: "reset" });
  logger.info(
    { event: "auth.mfa_reset", userId: target.id, actorId: me.userId, removed: factors.length },
    "authenticator apps reset by an HR Admin",
  );
  return { removed: factors.length };
}
