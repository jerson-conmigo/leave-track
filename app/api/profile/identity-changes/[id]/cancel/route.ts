import type { NextRequest } from "next/server";
import { AppError } from "@/lib/api/errors";
import { ok } from "@/lib/api/response";
import { withErrorHandler } from "@/lib/api/with-error-handler";
import { getSession } from "@/lib/auth/session";
import { cancelIdentityChange, getIdentityChangeDeps } from "@/lib/identity-changes";

/** POST /api/profile/identity-changes/:id/cancel — withdraw your own open request (TASK-045). 200 · 401 · 404 · 409. */
export const POST = withErrorHandler(
  async (_req: NextRequest, ctx: RouteContext<"/api/profile/identity-changes/[id]/cancel">) => {
    const session = await getSession();
    if (!session) throw new AppError("UNAUTHENTICATED", "Sign in to continue.");
    const { id } = await ctx.params;
    await cancelIdentityChange(session, id, getIdentityChangeDeps());
    return ok({ ok: true }, { headers: { "Cache-Control": "private, no-store" } });
  },
);
