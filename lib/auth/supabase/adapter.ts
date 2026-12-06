import type { CookieIO } from "@/lib/auth/cookie-io";
import type { AssuranceLevel, AuthProvider } from "@/lib/auth/provider";
import { clearProviderCookies, createSupabaseServerClient } from "@/lib/auth/supabase/client";

/**
 * The Supabase Auth half of the auth port (TASK-024, ADR-LeaveTrack-E004). Every
 * failure — wrong password, dead or revoked session, Supabase unreachable — fails
 * CLOSED (no identity). Logs carry error codes only: never emails, tokens or passwords.
 */
type SupabaseAccount = Omit<AuthProvider, "name" | "createSessionToken" | "readSessionToken">;

const noCookies: CookieIO = { getAll: () => [], setAll: () => {} };

/**
 * TASK-046: cookies held in memory for ONE call — a provider session that never reaches the
 * browser (password re-authentication must not replace the person's own aal2 session).
 */
function memoryCookies(): CookieIO {
  const jar = new Map<string, string>();
  return {
    getAll: () => [...jar].map(([name, value]) => ({ name, value })),
    setAll(cookies) {
      for (const { name, value } of cookies) {
        if (value) jar.set(name, value);
        else jar.delete(name);
      }
    },
  };
}

/** TASK-046: the `aal` claim of an access token the Auth server has JUST accepted (getUser). */
function aalOf(accessToken: string): AssuranceLevel {
  try {
    const payload = JSON.parse(
      Buffer.from(accessToken.split(".")[1] ?? "", "base64url").toString("utf8"),
    ) as { aal?: unknown };
    return payload.aal === "aal2" ? "aal2" : "aal1";
  } catch {
    return "aal1"; // unreadable → the lower level: fail closed
  }
}

/** Codes the provider gives a wrong, used or expired authenticator code. */
const WRONG_CODE = new Set([
  "mfa_verification_failed",
  "mfa_verification_rejected",
  "mfa_challenge_expired",
]);

/**
 * This module is reached from proxy.ts, which Netlify bundles into an edge handler that
 * cannot load externalized packages — so it must not import `@/lib/logger` (pino). One
 * JSON line in the same shape (level 40 = warn), error codes only.
 */
const warn = (error: { code?: string; status?: number } | null | unknown, msg: string) =>
  // eslint-disable-next-line no-console -- pino cannot be imported here (see above)
  console.warn(
    JSON.stringify({
      level: 40,
      time: new Date().toISOString(),
      app: "leave-track",
      code: (error as { code?: string })?.code,
      status: (error as { status?: number })?.status,
      msg,
    }),
  );

export const supabaseAccount: SupabaseAccount = {
  async refresh(io) {
    try {
      // getClaims verifies the access token and refreshes it (writing new cookies) when
      // it has expired.
      const { data, error } = await createSupabaseServerClient(io).auth.getClaims();
      if (!error && typeof data?.claims?.sub === "string") return true;
      if (error) warn(error, "provider session refresh failed");
    } catch (error) {
      warn(error, "provider session refresh threw");
    }
    clearProviderCookies(io);
    return false;
  },

  async currentProviderUser(io) {
    try {
      // getUser asks the Auth server, so a signed-out (revoked) session is rejected even
      // while its access token has not expired yet (AC3).
      const { data, error } = await createSupabaseServerClient(io).auth.getUser();
      return error || !data.user ? null : data.user.id;
    } catch (error) {
      warn(error, "provider user lookup threw");
      return null;
    }
  },

  async currentProviderState(io) {
    try {
      const client = createSupabaseServerClient(io);
      // The session's access token (refreshed if needed), then the Auth server checks THAT
      // token — so a revoked session is rejected, and its aal claim can be trusted.
      const { data: local } = await client.auth.getSession();
      const token = local.session?.access_token;
      if (!token) return null;
      const { data, error } = await client.auth.getUser(token);
      if (error || !data.user) return null;
      return {
        authUserId: data.user.id,
        aal: aalOf(token),
        hasVerifiedFactor: (data.user.factors ?? []).some(
          (f) => f.factor_type === "totp" && f.status === "verified",
        ),
      };
    } catch (error) {
      warn(error, "provider state lookup threw");
      return null;
    }
  },

  async listTotpFactors(io) {
    try {
      const { data, error } = await createSupabaseServerClient(io).auth.mfa.listFactors();
      if (error || !data) return null;
      return data.totp.map((f) => ({
        id: f.id,
        name: f.friendly_name ?? null,
        createdAt: f.created_at,
      }));
    } catch (error) {
      warn(error, "listing authenticator apps threw");
      return null;
    }
  },

  async enrolTotp(io) {
    try {
      const mfa = createSupabaseServerClient(io).auth.mfa;
      // An abandoned set-up leaves an UNVERIFIED factor: drop it, so a retry starts clean.
      const { data: existing } = await mfa.listFactors();
      for (const f of existing?.all ?? []) {
        if (f.factor_type === "totp" && f.status === "unverified") {
          await mfa.unenroll({ factorId: f.id });
        }
      }
      const { data, error } = await mfa.enroll({
        factorType: "totp",
        friendlyName: `Authenticator app ${Date.now()}`,
      });
      if (error || !data || data.type !== "totp") {
        warn(error, "authenticator app enrolment refused");
        return { ok: false, reason: "refused" };
      }
      return {
        ok: true,
        enrolment: { factorId: data.id, qrDataUri: data.totp.qr_code, secret: data.totp.secret },
      };
    } catch (error) {
      warn(error, "authenticator app enrolment threw");
      return { ok: false, reason: "refused" };
    }
  },

  async verifyTotp(io, factorId, code) {
    try {
      const { error } = await createSupabaseServerClient(io).auth.mfa.challengeAndVerify({
        factorId,
        code,
      });
      if (!error) return { ok: true };
      warn(error, "authenticator code refused");
      return { ok: false, reason: WRONG_CODE.has(error.code ?? "") ? "wrong_code" : "refused" };
    } catch (error) {
      warn(error, "authenticator code check threw");
      return { ok: false, reason: "refused" };
    }
  },

  async removeTotp(io, factorId) {
    try {
      const { error } = await createSupabaseServerClient(io).auth.mfa.unenroll({ factorId });
      if (!error) return { ok: true };
      warn(error, "removing an authenticator app refused");
      return { ok: false, reason: "refused" };
    } catch (error) {
      warn(error, "removing an authenticator app threw");
      return { ok: false, reason: "refused" };
    }
  },

  async sendEmailCode(email) {
    try {
      const { error } = await createSupabaseServerClient(noCookies).auth.signInWithOtp({
        email,
        // Existing identities only: never a sign-up (ADR-E004 — users are invited).
        options: { shouldCreateUser: false },
      });
      // Unknown address (otp_disabled), rate limit, … — all invisible to the caller.
      if (error) warn(error, "sign-in code not sent");
    } catch (error) {
      warn(error, "sign-in code request threw");
    }
  },

  async verifyEmailCode(io, email, code) {
    try {
      const { data, error } = await createSupabaseServerClient(io).auth.verifyOtp({
        email,
        token: code,
        type: "email",
      });
      if (error || !data.user) {
        warn(error, "sign-in code refused");
        return { ok: false };
      }
      return { ok: true, authUserId: data.user.id };
    } catch (error) {
      warn(error, "sign-in code check threw");
      return { ok: false };
    }
  },

  async signInWithPassword(io, email, password) {
    try {
      const { data, error } = await createSupabaseServerClient(io).auth.signInWithPassword({
        email,
        password,
      });
      if (error || !data.user) {
        warn(error, "provider sign-in refused");
        return { ok: false };
      }
      return { ok: true, authUserId: data.user.id };
    } catch (error) {
      warn(error, "provider sign-in threw");
      return { ok: false };
    }
  },

  async changePassword(io, { email, currentPassword, newPassword, expectAuthUserId }) {
    try {
      // (a) Re-authenticate (AC1) — the SAME identity as the session, never matched by email.
      // TASK-046: on a throwaway session held in memory, so the person's own session keeps its
      // assurance level (a fresh password session is aal1, and the provider refuses a password
      // update at aal1 to anyone with an authenticator app). It is revoked straight away.
      const probe = createSupabaseServerClient(memoryCookies());
      const auth = await probe.auth.signInWithPassword({ email, password: currentPassword });
      if (auth.error || !auth.data.user) return { ok: false, reason: "wrong_password" };
      await probe.auth.signOut({ scope: "local" }).catch(() => {});
      if (auth.data.user.id !== expectAuthUserId) {
        warn(null, "password change: re-authenticated as a different identity");
        return { ok: false, reason: "refused" };
      }
      // (b) The new password, on the person's own session.
      const client = createSupabaseServerClient(io);
      const updated = await client.auth.updateUser({ password: newPassword });
      if (updated.error || !updated.data.user) {
        warn(updated.error, "password change refused");
        return { ok: false, reason: "refused" };
      }
      // (c) Sign out every OTHER session of this person at the provider (AC2).
      const others = await client.auth.signOut({ scope: "others" });
      if (others.error) warn(others.error, "revoking other sessions failed");
      return { ok: true, authUserId: updated.data.user.id };
    } catch (error) {
      warn(error, "password change threw");
      return { ok: false, reason: "refused" };
    }
  },

  async requestEmailChange(io, { newEmail, expectAuthUserId }) {
    try {
      const client = createSupabaseServerClient(io);
      const { data: current, error: sessionError } = await client.auth.getUser();
      if (sessionError || !current.user || current.user.id !== expectAuthUserId) {
        warn(sessionError, "email change: no matching provider session");
        return { ok: false, reason: "refused" };
      }
      // Supabase emails the confirmation link(s) (template: supabase/templates/email_change.html).
      const { error } = await client.auth.updateUser({ email: newEmail });
      if (error) {
        warn(error, "email change request refused");
        return { ok: false, reason: "refused" };
      }
      return { ok: true };
    } catch (error) {
      warn(error, "email change request threw");
      return { ok: false, reason: "refused" };
    }
  },

  async confirmEmailChange(io, tokenHash) {
    try {
      const { data, error } = await createSupabaseServerClient(io).auth.verifyOtp({
        token_hash: tokenHash,
        type: "email_change",
      });
      if (error || !data.user?.email) {
        warn(error, "email change link refused");
        return { ok: false };
      }
      // (If a project had double confirmation on, a first link could leave the old address.)
      return { ok: true, authUserId: data.user.id, email: data.user.email };
    } catch (error) {
      warn(error, "email change link threw");
      return { ok: false };
    }
  },

  async verifyEmailLink(io, tokenHash, type) {
    try {
      const { error } = await createSupabaseServerClient(io).auth.verifyOtp({
        token_hash: tokenHash,
        type,
      });
      if (error) warn(error, "email link refused");
      return !error;
    } catch (error) {
      warn(error, "email link verification threw");
      return false;
    }
  },

  async setPassword(io, password) {
    try {
      const client = createSupabaseServerClient(io);
      const { data: current, error: sessionError } = await client.auth.getUser();
      if (sessionError || !current.user) return { ok: false };
      const { data, error } = await client.auth.updateUser({ password });
      if (error || !data.user) {
        warn(error, "password update refused");
        return { ok: false };
      }
      return { ok: true, authUserId: data.user.id };
    } catch (error) {
      warn(error, "password update threw");
      return { ok: false };
    }
  },

  async requestPasswordReset(email, redirectTo) {
    try {
      const { error } = await createSupabaseServerClient(noCookies).auth.resetPasswordForEmail(
        email,
        { redirectTo },
      );
      // Unknown address, rate limit, … — all invisible to the caller (no enumeration).
      if (error) warn(error, "password reset request not sent");
    } catch (error) {
      warn(error, "password reset request threw");
    }
  },

  async signOut(io) {
    try {
      // "local": revoke THIS session's refresh token on the Auth server.
      const { error } = await createSupabaseServerClient(io).auth.signOut({ scope: "local" });
      if (error) warn(error, "provider sign-out failed");
    } catch (error) {
      warn(error, "provider sign-out threw");
    }
    clearProviderCookies(io);
  },
};
