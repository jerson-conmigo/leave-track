import type { NextRequest } from "next/server";
import { AppError } from "@/lib/api/errors";
import { ok } from "@/lib/api/response";
import { withErrorHandler } from "@/lib/api/with-error-handler";
import { getSession } from "@/lib/auth/session";
import { getUserAdminDeps, reactivateUser } from "@/lib/users";

/** POST /api/users/:id/reactivate — TASK-043 (D5), audited. 200 · 401 · 403 · 404 · 409. */
export const POST = withErrorHandler(
  async (_req: NextRequest, ctx: RouteContext<"/api/users/[id]/reactivate">) => {
    const session = await getSession();
    if (!session) throw new AppError("UNAUTHENTICATED", "Sign in to continue.");
    const { id } = await ctx.params;
    const result = await reactivateUser(session, id, getUserAdminDeps());
    return ok(result, { headers: { "Cache-Control": "private, no-store" } });
  },
);
