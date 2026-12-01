import type { NextRequest } from "next/server";
import { AppError } from "@/lib/api/errors";
import { ok } from "@/lib/api/response";
import { withErrorHandler } from "@/lib/api/with-error-handler";
import { getSession } from "@/lib/auth/session";
import { getWorkRequestDeps, recordConflictException } from "@/lib/work-requests";

/**
 * POST /api/work-requests/conflict-exceptions — an HR Admin records how a leave ↔ work-request
 * conflict on one employee's date is handled (TASK-060): keep_both (exception) or follow_up
 * (existing conflict only), with a reason. Append-only; no request is changed.
 * Body: { userId, workDate, disposition, reason, leaveRequestId?, workRequestId? }.
 * 201 { exception } · 400 · 401 · 403 · 409 (already recorded).
 */
export const POST = withErrorHandler(async (req: NextRequest) => {
  const session = await getSession();
  if (!session) throw new AppError("UNAUTHENTICATED", "Sign in to continue.");
  const body = await req.json().catch(() => null);
  const result = await recordConflictException(session, body, getWorkRequestDeps());
  return ok(result, { status: 201, headers: { "Cache-Control": "private, no-store" } });
});
