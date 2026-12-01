import type { NextRequest } from "next/server";
import { AppError } from "@/lib/api/errors";
import { ok } from "@/lib/api/response";
import { withErrorHandler } from "@/lib/api/with-error-handler";
import { getSession } from "@/lib/auth/session";
import { getSettingsDeps, updateSetting } from "@/lib/settings";

/**
 * PUT /api/settings/:key — an HR Admin changes one setting (TASK-040). Body: { value }.
 * Out-of-range values are refused (AC1); every change is audited (AC2); it applies to new
 * proposals, sessions and requests only. 200 { key, value } · 400 · 401 · 403 · 404.
 */
export const PUT = withErrorHandler(
  async (req: NextRequest, ctx: RouteContext<"/api/settings/[key]">) => {
    const session = await getSession();
    if (!session) throw new AppError("UNAUTHENTICATED", "Sign in to continue.");
    const { key } = await ctx.params;
    const body = await req.json().catch(() => null);
    const result = await updateSetting(session, key, body, getSettingsDeps());
    return ok(result, { headers: { "Cache-Control": "private, no-store" } });
  },
);
