import { cookies } from "next/headers";
import { type NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { AppError } from "@/lib/api/errors";
import { withErrorHandler } from "@/lib/api/with-error-handler";
import { fromCookieJar } from "@/lib/auth/cookie-io";
import { getAuthProvider } from "@/lib/auth/provider";
import { repository } from "@/lib/data/repositories";
import { confirmEmailChangeLink, getIdentityChangeStore } from "@/lib/identity-changes";

/**
 * GET /auth/confirm?token_hash=…&type=invite|recovery — the target of the invite and
 * password-reset emails (supabase/templates/*.html; TASK-024). Exchanges the one-time
 * token for a provider session, then ALWAYS continues to /auth/set-password: the
 * destination is fixed, never taken from the query (no open redirect). A bad or used
 * link goes to /login with a generic notice. 404 unless AUTH_PROVIDER=supabase.
 *
 * TASK-045: type=email_change → /profile?email=confirmed | pending-other, or /login?error=link.
 * Only the identity the provider verified counts (matched by auth_user_id), never the query.
 */
const ConfirmQuery = z.object({
  token_hash: z.string().min(1).max(512),
  type: z.enum(["invite", "recovery", "email_change"]),
});

const SET_PASSWORD_PATH = "/auth/set-password";

export const GET = withErrorHandler(async (request: NextRequest) => {
  const provider = getAuthProvider();
  if (provider.name !== "supabase") throw new AppError("NOT_FOUND", "Not found.");

  const parsed = ConfirmQuery.safeParse(Object.fromEntries(request.nextUrl.searchParams));
  if (parsed.success && parsed.data.type === "email_change") {
    const outcome = await confirmEmailChangeLink(parsed.data.token_hash, {
      store: getIdentityChangeStore(),
      provider,
      io: fromCookieJar(await cookies()),
      findUserByAuthUserId: (id) => repository.getUserByAuthUserId(id),
    });
    const to = outcome === "invalid" ? "/login?error=link" : `/profile?email=${outcome}`;
    return NextResponse.redirect(new URL(to, request.url));
  }
  const ok =
    parsed.success &&
    (await provider.verifyEmailLink(
      fromCookieJar(await cookies()),
      parsed.data.token_hash,
      parsed.data.type as "invite" | "recovery", // email_change returned above
    ));

  const target = ok ? SET_PASSWORD_PATH : "/login?error=link";
  return NextResponse.redirect(new URL(target, request.url));
});
