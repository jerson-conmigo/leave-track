import { cookies } from "next/headers";
import type { NextRequest } from "next/server";
import { AppError } from "@/lib/api/errors";
import { ok } from "@/lib/api/response";
import { withErrorHandler } from "@/lib/api/with-error-handler";
import { fromCookieJar } from "@/lib/auth/cookie-io";
import { getAuthProvider } from "@/lib/auth/provider";
import { getSession } from "@/lib/auth/session";
import { getIdentityChangeStore, sendEmailConfirmation } from "@/lib/identity-changes";

/**
 * POST /api/profile/identity-changes/:id/send-confirmation — after HR approved your email change,
 * the provider emails the confirmation link(s) (TASK-045, AC1). 200 · 400 (demo sign-in) · 401 ·
 * 404 · 409 (not approved, expired, provider refused).
 */
export const POST = withErrorHandler(
  async (
    _req: NextRequest,
    ctx: RouteContext<"/api/profile/identity-changes/[id]/send-confirmation">,
  ) => {
    const session = await getSession();
    if (!session) throw new AppError("UNAUTHENTICATED", "Sign in to continue.");
    const { id } = await ctx.params;
    await sendEmailConfirmation(session, id, {
      store: getIdentityChangeStore(),
      provider: getAuthProvider(),
      io: fromCookieJar(await cookies()),
    });
    return ok({ ok: true }, { headers: { "Cache-Control": "private, no-store" } });
  },
);
