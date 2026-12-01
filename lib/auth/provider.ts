import type { CookieIO } from "@/lib/auth/cookie-io";
import { SESSION_MAX_AGE_SECONDS } from "@/lib/auth/cookies";
import { sessionPolicy } from "@/lib/auth/session-policy";
import { getSessionSecret } from "@/lib/auth/session-secret";
import {
  newSessionId,
  renewClaims,
  signSessionToken,
  verifySessionToken,
  type SessionClaims,
} from "@/lib/auth/session-token";
import { supabaseAccount } from "@/lib/auth/supabase/adapter";
import type { User } from "@/lib/data/types";
import { env } from "@/lib/env";

/**
 * Auth port (ADR-LeaveTrack-E004). Callers (login actions, the account pages, proxy.ts,
 * getSession) depend on this interface only.
 *
 * Two layers (TASK-024):
 *  - the PROVIDER session proves who someone is (Supabase Auth keeps it in its own cookies);
 *  - our SIGNED session token (the session cookie, TASK-023) says which LeaveTrack user they
 *    are. It is minted only after the provider identity was matched to a users row by
 *    `users.auth_user_id` — never by email.
 * Authorization always comes from the users row (getSession), never from either token.
 */
export type EmailLinkType = "invite" | "recovery";
export type ProviderResult = { ok: true; authUserId: string } | { ok: false };
/** TASK-044: why a password change didn't happen. */
export type ChangePasswordResult =
  | { ok: true; authUserId: string }
  | { ok: false; reason: "wrong_password" | "refused" | "unsupported" };

/** Returned by `currentProviderUser` for an adapter without a provider session (mock). */
/** TASK-045 — confirming an email change; `email` is the identity's address afterwards. */
export type EmailChangeConfirmation =
  { ok: true; authUserId: string; email: string } | { ok: false };

export const NO_PROVIDER_SESSION = "no-provider-session";

/**
 * TASK-046 — the provider session's assurance level: aal1 = one factor (password, emailed code
 * or link), aal2 = an authenticator-app (TOTP) code was verified on top.
 */
export type AssuranceLevel = "aal1" | "aal2";
/** TASK-046 — a LIVE provider session, as the Auth server sees it right now. */
export type ProviderState = {
  authUserId: string;
  aal: AssuranceLevel;
  /** The identity has at least one VERIFIED authenticator app (TOTP factor). */
  hasVerifiedFactor: boolean;
};
/** TASK-046 — a verified authenticator app. */
export type TotpFactor = { id: string; name: string | null; createdAt: string };
/** TASK-046 — a new, not yet verified authenticator app: shown once as a QR code + secret. */
export type TotpEnrolment = { factorId: string; qrDataUri: string; secret: string };
export type MfaResult =
  { ok: true } | { ok: false; reason: "wrong_code" | "refused" | "unsupported" };

export interface AuthProvider {
  readonly name: "mock" | "supabase";
  /** A new signed session token for `user`: a NEW session (new sid) on every sign-in. */
  /** `idleSeconds` (TASK-040): HR's idle timeout at sign-in, carried by the session. */
  createSessionToken(user: Pick<User, "id" | "role">, opts?: { idleSeconds?: number }): string;
  /** Verified claims, or null for a missing, forged, tampered, expired or IDLE token. */
  readSessionToken(token: string | undefined): SessionClaims | null;
  /** proxy.ts: keep the provider session fresh. False = no live provider session. */
  refresh(io: CookieIO): Promise<boolean>;
  /**
   * getSession: the provider user id of a LIVE provider session (checked with the
   * provider, so a revoked session is null), or NO_PROVIDER_SESSION for the mock.
   */
  currentProviderUser(io: CookieIO): Promise<string | null | typeof NO_PROVIDER_SESSION>;
  /**
   * TASK-046 — like currentProviderUser (one Auth-server check), plus the session's assurance
   * level and whether the identity has a verified authenticator app. getSession enforces MFA
   * from this on every request.
   */
  currentProviderState(io: CookieIO): Promise<ProviderState | null | typeof NO_PROVIDER_SESSION>;
  /** TASK-046 — the session user's VERIFIED authenticator apps; null without a live session. */
  listTotpFactors(io: CookieIO): Promise<TotpFactor[] | null>;
  /** TASK-046 — start adding an authenticator app (unverified until verifyTotp succeeds). */
  enrolTotp(
    io: CookieIO,
  ): Promise<
    { ok: true; enrolment: TotpEnrolment } | { ok: false; reason: "refused" | "unsupported" }
  >;
  /** TASK-046 — check a code from `factorId`; on success the provider session becomes aal2. */
  verifyTotp(io: CookieIO, factorId: string, code: string): Promise<MfaResult>;
  /** TASK-046 — remove an authenticator app (the provider requires an aal2 session). */
  removeTotp(io: CookieIO, factorId: string): Promise<MfaResult>;
  /**
   * TASK-046 — email a one-time sign-in code to an EXISTING identity (never creates one: no
   * self-registration). Never reveals whether the address exists.
   */
  sendEmailCode(email: string): Promise<void>;
  /** TASK-046 — sign in with an emailed code (single use, expires); aal1 like a password. */
  verifyEmailCode(io: CookieIO, email: string, code: string): Promise<ProviderResult>;
  signInWithPassword(io: CookieIO, email: string, password: string): Promise<ProviderResult>;
  /** Exchange an emailed invite / password-reset link for a provider session. */
  verifyEmailLink(io: CookieIO, tokenHash: string, type: EmailLinkType): Promise<boolean>;
  /** Set the password of the current provider session's user. */
  setPassword(io: CookieIO, password: string): Promise<ProviderResult>;
  /** Email a password-reset link. Never reveals whether the address exists. */
  requestPasswordReset(email: string, redirectTo: string): Promise<void>;
  /** Revoke the provider session (sign-out) and clear its cookies. */
  signOut(io: CookieIO): Promise<void>;
  /**
   * TASK-044 — change the signed-in person's password: re-authenticate with `currentPassword`
   * (must be the same identity as `expectAuthUserId`), set `newPassword`, and revoke the
   * person's OTHER provider sessions. The current provider session stays signed in.
   */
  changePassword(
    io: CookieIO,
    input: {
      email: string;
      currentPassword: string;
      newPassword: string;
      expectAuthUserId: string;
    },
  ): Promise<ChangePasswordResult>;
  /**
   * TASK-045 — ask the provider to change THIS session's sign-in email (it emails confirmation
   * link to the NEW address; the old address is told once it's done). Uses the
   * person's own session — no service-role key (ADR-E004).
   */
  requestEmailChange(
    io: CookieIO,
    input: { newEmail: string; expectAuthUserId: string },
  ): Promise<{ ok: true } | { ok: false; reason: "refused" | "unsupported" }>;
  /** TASK-045 — verify an email-change link; returns the identity and its email afterwards. */
  confirmEmailChange(io: CookieIO, tokenHash: string): Promise<EmailChangeConfirmation>;
}

const nowSeconds = () => Math.floor(Date.now() / 1000);

const sessionTokens = {
  createSessionToken(user: Pick<User, "id" | "role">, opts?: { idleSeconds?: number }) {
    const iat = nowSeconds();
    return signSessionToken(
      {
        uid: user.id,
        role: user.role,
        sid: newSessionId(),
        iat,
        lat: iat,
        exp: iat + SESSION_MAX_AGE_SECONDS,
        ...(opts?.idleSeconds !== undefined ? { idl: opts.idleSeconds } : {}),
      },
      getSessionSecret(),
    );
  },
  readSessionToken(token: string | undefined) {
    if (!token) return null;
    const result = verifySessionToken(
      token,
      getSessionSecret(),
      nowSeconds(),
      sessionPolicy().idleSeconds,
    );
    return result.ok ? result.claims : null;
  },
};

/**
 * TASK-025 sliding idle window: the same session after activity at `now` — only `lat` moves;
 * `exp` (the 8-hour absolute limit) is copied, never recomputed. Written to the cookie only
 * by renewSession in lib/auth/sign-in.ts, which only proxy.ts calls.
 */
export function renewSessionToken(claims: SessionClaims, now: number = nowSeconds()): string {
  return signSessionToken(renewClaims(claims, now), getSessionSecret());
}

/**
 * Mock adapter — DEV/TEST ONLY: sign-in picks a seeded user without credentials, and
 * there is no provider session. lib/env.ts refuses to start a deployed environment
 * with AUTH_PROVIDER=mock.
 */
export const mockAuthProvider: AuthProvider = {
  name: "mock",
  ...sessionTokens,
  refresh: async () => true,
  currentProviderUser: async () => NO_PROVIDER_SESSION,
  // TASK-046: demo sign-in has no provider, so no MFA and no emailed codes (hidden in the UI).
  currentProviderState: async () => NO_PROVIDER_SESSION,
  listTotpFactors: async () => null,
  enrolTotp: async () => ({ ok: false, reason: "unsupported" }),
  verifyTotp: async () => ({ ok: false, reason: "unsupported" }),
  removeTotp: async () => ({ ok: false, reason: "unsupported" }),
  sendEmailCode: async () => {},
  verifyEmailCode: async () => ({ ok: false }),
  signInWithPassword: async () => ({ ok: false }),
  verifyEmailLink: async () => false,
  setPassword: async () => ({ ok: false }),
  requestPasswordReset: async () => {},
  signOut: async () => {},
  // Demo sign-in has no passwords (TASK-044).
  changePassword: async () => ({ ok: false, reason: "unsupported" }),
  // …and no email (TASK-045): email changes are hidden in demo sign-in.
  requestEmailChange: async () => ({ ok: false, reason: "unsupported" }),
  confirmEmailChange: async () => ({ ok: false }),
};

/** Supabase Auth adapter (TASK-024) — every deployed environment. */
export const supabaseAuthProvider: AuthProvider = {
  name: "supabase",
  ...sessionTokens,
  ...supabaseAccount,
};

export function getAuthProvider(): AuthProvider {
  return env.AUTH_PROVIDER === "supabase" ? supabaseAuthProvider : mockAuthProvider;
}
