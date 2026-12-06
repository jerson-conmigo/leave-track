import type { NextRequest } from "next/server";
import { AppError } from "@/lib/api/errors";
import { ok } from "@/lib/api/response";
import { withErrorHandler } from "@/lib/api/with-error-handler";
import { getSession } from "@/lib/auth/session";
import { cancelWorkRequest, getWorkRequestDeps } from "@/lib/work-requests";

/**
 * POST /api/work-requests/:id/cancel — the employee withdraws their own PENDING request.
 * 200 { request } · 401 · 403 (not yours) · 404 · 409 (no longer pending).
 */
export const POST = withErrorHandler(
  async (_req: NextRequest, ctx: RouteContext<"/api/work-requests/[id]/cancel">) => {
    const session = await getSession();
    if (!session) throw new AppError("UNAUTHENTICATED", "Sign in to continue.");
    const { id } = await ctx.params;
    const result = await cancelWorkRequest(session, id, getWorkRequestDeps());
    return ok(result, { headers: { "Cache-Control": "private, no-store" } });
  },
);
