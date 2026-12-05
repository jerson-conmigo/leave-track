import { AppError } from "@/lib/api/errors";
import type { CookieIO } from "@/lib/auth/cookie-io";
import { type AuthProvider, NO_PROVIDER_SESSION } from "@/lib/auth/provider";
import type { Session } from "@/lib/auth/session";
import { completeSignIn } from "@/lib/auth/sign-in";
import {
  isSignInThrottled,
  recordSignInFailure,
  recordSignInSuccess,
  signInKeys,
  THROTTLED_MESSAGE,
  UNAVAILABLE_MESSAGE,
} from "@/lib/auth/sign-in-throttle";
import { logger } from "@/lib/logger";
import type { ProfileStore } from "@/lib/profile/store";
import type { RateLimitStore } from "@/lib/rate-limit/store";
import { ChangePasswordSchema } from "@/lib/validation/auth";

type WritableJar = Parameters<typeof completeSignIn>[0];

export type ChangePasswordDeps = {
  store: ProfileStore;
  provider: AuthProvider;
  /** The provider's cookies (Supabase session) for this request. */
  io: CookieIO;
  /** Where the re-issued session cookie is written (completeSignIn). */
  jar: WritableJar;
  rateLimit: RateLimitStore;
  ip: string;
  secret: string;
  /** The idle timeout new sessions get (TASK-040). */
  idleSeconds: number;
  now?: Date;
};

export const WRONG_PASSWORD_MESSAGE = "Your current password is incorrect.";

/**
 * TASK-044 (US-20) — change your own password.
 *  AC1: re-authentication with the current password (through the provider; the app never stores
 *       passwords), rate-limited like sign-in (per account and IP), one generic message.
 *  AC2: on success every OTHER session is signed out — at the provider (signOut others) and in
 *       the app (users.sessions_valid_after) — and THIS session is re-issued so it stays in.
 */
export async function changePassword(
  session: Pick<Session, "userId" | "role" | "email">,
  rawInput: unknown,
  deps: ChangePasswordDeps,
): Promise<{ changed: true }> {
  const { provider } = deps;
  if (provider.name !== "supabase") {
    throw new AppError("VALIDATION_ERROR", "Password changes aren't available with demo sign-in.");
  }
  const parsed = ChangePasswordSchema.safeParse(rawInput);
  if (!parsed.success) {
    throw new AppError("VALIDATION_ERROR", parsed.error.issues[0]?.message ?? "Invalid password.");
  }
  const now = deps.now ?? new Date();
  const keys = signInKeys(session.email, deps.ip, deps.secret);
  try {
    if (await isSignInThrottled(deps.rateLimit, keys, now)) {
      throw new AppError("VALIDATION_ERROR", THROTTLED_MESSAGE);
    }
  } catch (error) {
    if (error instanceof AppError) throw error;
    logger.error(
      { event: "auth.change_password_throttle_unavailable", err: error },
      "limiter down",
    );
    throw new AppError("VALIDATION_ERROR", UNAVAILABLE_MESSAGE);
  }

  const authUserId = await provider.currentProviderUser(deps.io);
  if (authUserId === null || authUserId === NO_PROVIDER_SESSION) {
    throw new AppError("UNAUTHENTICATED", "Your session has expired. Sign in again.");
  }

  const result = await provider.changePassword(deps.io, {
    email: session.email,
    currentPassword: parsed.data.currentPassword,
    newPassword: parsed.data.password,
    expectAuthUserId: authUserId,
  });
  if (!result.ok) {
    if (result.reason === "wrong_password") {
      await recordSignInFailure(deps.rateLimit, keys, now).catch((err: unknown) =>
        logger.error({ event: "auth.change_password_throttle_unavailable", err }, "not recorded"),
      );
      throw new AppError("VALIDATION_ERROR", WRONG_PASSWORD_MESSAGE);
    }
    throw new AppError("CONFLICT", "We couldn't change your password. Try again in a moment.");
  }

  await recordSignInSuccess(deps.rateLimit, keys).catch(() => {});
  // AC2: everything signed in before now is refused from its next request …
  await deps.store.revokeOtherSessions(session.userId, now);
  // … except THIS session, re-issued with a fresh sign-in time (the only cookie writer).
  completeSignIn(deps.jar, { id: session.userId, role: session.role }, deps.idleSeconds);
  logger.info(
    { event: "auth.password_changed", userId: session.userId },
    "password changed; other sessions signed out",
  );
  return { changed: true };
}
