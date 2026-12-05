import type { NextRequest } from "next/server";
import { AppError } from "@/lib/api/errors";
import { ok } from "@/lib/api/response";
import { withErrorHandler } from "@/lib/api/with-error-handler";
import { getSession } from "@/lib/auth/session";
import { getPolicyDeps, withdrawPolicy } from "@/lib/policies";

/**
 * POST /api/policies/versions/:id/withdraw — an HR Admin withdraws a scheduled rate entered by
 * mistake, before its month is accrued (TASK-039). The version stays in the history.
 *
 * 200 { success: true, data: { version } } · 400 VALIDATION_ERROR · 401 UNAUTHENTICATED ·
 * 403 FORBIDDEN · 404 NOT_FOUND · 409 CONFLICT (already accrued, or already withdrawn)
 */
export const POST = withErrorHandler(
  async (_req: NextRequest, ctx: RouteContext<"/api/policies/versions/[id]/withdraw">) => {
    const session = await getSession();
    if (!session) throw new AppError("UNAUTHENTICATED", "Sign in to continue.");
    const { id } = await ctx.params;
    const result = await withdrawPolicy(session, { versionId: id }, getPolicyDeps());
    return ok(result, { headers: { "Cache-Control": "private, no-store" } });
  },
);
