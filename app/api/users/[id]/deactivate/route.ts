import type { NextRequest } from "next/server";
import { AppError } from "@/lib/api/errors";
import { ok } from "@/lib/api/response";
import { withErrorHandler } from "@/lib/api/with-error-handler";
import { getSession } from "@/lib/auth/session";
import { deactivateUser, getUserAdminDeps } from "@/lib/users";

/**
 * POST /api/users/:id/deactivate — no hard delete (TASK-043 AC3). Body: { reassignTo? } —
 * required when the person manages active people (their reports move there, D3).
 * 200 · 400 · 401 · 403 · 404 · 409 (last HR Admin, already deactivated).
 */
export const POST = withErrorHandler(
  async (req: NextRequest, ctx: RouteContext<"/api/users/[id]/deactivate">) => {
    const session = await getSession();
    if (!session) throw new AppError("UNAUTHENTICATED", "Sign in to continue.");
    const { id } = await ctx.params;
    const body = await req.json().catch(() => ({}));
    const result = await deactivateUser(session, id, body, getUserAdminDeps());
    return ok(result, { headers: { "Cache-Control": "private, no-store" } });
  },
);
