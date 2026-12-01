import type { NextRequest } from "next/server";
import { AppError } from "@/lib/api/errors";
import { ok } from "@/lib/api/response";
import { withErrorHandler } from "@/lib/api/with-error-handler";
import { getSession } from "@/lib/auth/session";
import { getUserAdminDeps, updateUser } from "@/lib/users";

/**
 * PATCH /api/users/:id — change role and/or manager (TASK-043, HR only; never your own role).
 * Body: { role?, managerId? }. Effective on the person's next request (AC1).
 * 200 · 400 · 401 · 403 · 404 · 409 (last HR Admin, still manages people).
 */
export const PATCH = withErrorHandler(
  async (req: NextRequest, ctx: RouteContext<"/api/users/[id]">) => {
    const session = await getSession();
    if (!session) throw new AppError("UNAUTHENTICATED", "Sign in to continue.");
    const { id } = await ctx.params;
    const body = await req.json().catch(() => null);
    const result = await updateUser(session, id, body, getUserAdminDeps());
    return ok(result, { headers: { "Cache-Control": "private, no-store" } });
  },
);
