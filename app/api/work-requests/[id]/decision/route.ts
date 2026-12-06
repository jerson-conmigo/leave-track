import type { NextRequest } from "next/server";
import { AppError } from "@/lib/api/errors";
import { ok } from "@/lib/api/response";
import { withErrorHandler } from "@/lib/api/with-error-handler";
import { getSession } from "@/lib/auth/session";
import { decideWorkRequest, getWorkRequestDeps } from "@/lib/work-requests";

/**
 * POST /api/work-requests/:id/decision — whoever may decide the employee's requests (TASK-026)
 * approves or rejects (reason required). Body: { decision: "approve" } | { decision: "reject",
 * reason }. 200 { request, payroll } · 400 · 401 · 403 (your own) · 404 · 409 (already decided,
 * or CTO hours-per-day not configured).
 */
export const POST = withErrorHandler(
  async (req: NextRequest, ctx: RouteContext<"/api/work-requests/[id]/decision">) => {
    const session = await getSession();
    if (!session) throw new AppError("UNAUTHENTICATED", "Sign in to continue.");
    const { id } = await ctx.params;
    const body = await req.json().catch(() => {
      throw new AppError("VALIDATION_ERROR", "The request body must be JSON.");
    });
    const result = await decideWorkRequest(session, id, body, getWorkRequestDeps());
    return ok(result, { headers: { "Cache-Control": "private, no-store" } });
  },
);
