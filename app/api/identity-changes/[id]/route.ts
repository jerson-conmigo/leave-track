import type { NextRequest } from "next/server";
import { AppError } from "@/lib/api/errors";
import { ok } from "@/lib/api/response";
import { withErrorHandler } from "@/lib/api/with-error-handler";
import { getSession } from "@/lib/auth/session";
import { decideIdentityChange, getIdentityChangeDeps } from "@/lib/identity-changes";

/**
 * POST /api/identity-changes/:id — HR decides: { decision: "approve" } | { decision: "reject",
 * reason } (TASK-045; never your own). 200 · 400 · 401 · 403 · 404 · 409.
 */
export const POST = withErrorHandler(
  async (req: NextRequest, ctx: RouteContext<"/api/identity-changes/[id]">) => {
    const session = await getSession();
    if (!session) throw new AppError("UNAUTHENTICATED", "Sign in to continue.");
    const { id } = await ctx.params;
    const body = await req.json().catch(() => null);
    const request = await decideIdentityChange(session, id, body, getIdentityChangeDeps());
    return ok({ request }, { headers: { "Cache-Control": "private, no-store" } });
  },
);
