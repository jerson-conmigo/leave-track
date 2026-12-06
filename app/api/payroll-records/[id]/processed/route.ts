import type { NextRequest } from "next/server";
import { AppError } from "@/lib/api/errors";
import { ok } from "@/lib/api/response";
import { withErrorHandler } from "@/lib/api/with-error-handler";
import { getSession } from "@/lib/auth/session";
import { getWorkRequestDeps, processPayrollRecord } from "@/lib/work-requests";

/**
 * POST /api/payroll-records/:id/processed — an HR Admin marks a cash compensation record
 * processed, once, never their own (TASK-038 Phase B). Body: { payrollReference? }. Nothing is
 * calculated. 200 { record } · 400 · 401 · 403 · 404 · 409 (already processed).
 */
export const POST = withErrorHandler(
  async (req: NextRequest, ctx: RouteContext<"/api/payroll-records/[id]/processed">) => {
    const session = await getSession();
    if (!session) throw new AppError("UNAUTHENTICATED", "Sign in to continue.");
    const { id } = await ctx.params;
    const body = await req.json().catch(() => ({}));
    const result = await processPayrollRecord(session, id, body, getWorkRequestDeps());
    return ok(result, { headers: { "Cache-Control": "private, no-store" } });
  },
);
