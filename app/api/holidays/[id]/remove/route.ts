import type { NextRequest } from "next/server";
import { AppError } from "@/lib/api/errors";
import { ok } from "@/lib/api/response";
import { withErrorHandler } from "@/lib/api/with-error-handler";
import { getSession } from "@/lib/auth/session";
import { getHolidayDeps, removeHoliday } from "@/lib/holidays";

/**
 * POST /api/holidays/:id/remove — an HR Admin removes a holiday before its date (TASK-038, P-A4).
 * It stays listed as removed; requests already submitted keep their stored day counts.
 *
 * 200 { holiday } · 401 · 403 · 404 · 409 CONFLICT (already started or passed, or already removed)
 */
export const POST = withErrorHandler(
  async (_req: NextRequest, ctx: RouteContext<"/api/holidays/[id]/remove">) => {
    const session = await getSession();
    if (!session) throw new AppError("UNAUTHENTICATED", "Sign in to continue.");
    const { id } = await ctx.params;
    const result = await removeHoliday(session, { id }, getHolidayDeps());
    return ok(result, { headers: { "Cache-Control": "private, no-store" } });
  },
);
