import type { NextRequest } from "next/server";
import { AppError } from "@/lib/api/errors";
import { ok } from "@/lib/api/response";
import { withErrorHandler } from "@/lib/api/with-error-handler";
import { getSession } from "@/lib/auth/session";
import { getMfaResetDeps, resetAuthenticator } from "@/lib/mfa";

/**
 * POST /api/users/:id/mfa-reset — an HR Admin removes someone's lost authenticator apps
 * (TASK-064). Audited with the HR Admin as actor; the person is notified and signed out everywhere.
 * 200 · 400 · 401 · 403 (not an HR Admin, or yourself) · 404 · 409 (no sign-in yet, or not set up).
 */
export const POST = withErrorHandler(
  async (_req: NextRequest, ctx: RouteContext<"/api/users/[id]/mfa-reset">) => {
    const session = await getSession();
    if (!session) throw new AppError("UNAUTHENTICATED", "Sign in to continue.");
    const { id } = await ctx.params;
    const result = await resetAuthenticator(session, id, getMfaResetDeps());
    return ok(result, { headers: { "Cache-Control": "private, no-store" } });
  },
);
