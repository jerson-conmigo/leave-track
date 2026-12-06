import type { NextRequest } from "next/server";
import { AppError } from "@/lib/api/errors";
import { ok } from "@/lib/api/response";
import { withErrorHandler } from "@/lib/api/with-error-handler";
import { getSession } from "@/lib/auth/session";
import { repository } from "@/lib/data/repositories";
import { getIdentityChangeDeps, overrideName } from "@/lib/identity-changes";

/**
 * PATCH /api/users/:id/name — HR changes someone else's name directly (TASK-045, AC4).
 * Body: { firstName, lastName, reason }. Audited with the reason; the person is notified.
 * 200 · 400 · 401 · 403 (not HR, or your own name) · 404.
 */
export const PATCH = withErrorHandler(
  async (req: NextRequest, ctx: RouteContext<"/api/users/[id]/name">) => {
    const session = await getSession();
    if (!session) throw new AppError("UNAUTHENTICATED", "Sign in to continue.");
    const { id } = await ctx.params;
    const body = await req.json().catch(() => null);
    await overrideName(
      session,
      id,
      body,
      getIdentityChangeDeps(),
      await repository.getUserById(id),
    );
    return ok({ ok: true }, { headers: { "Cache-Control": "private, no-store" } });
  },
);
