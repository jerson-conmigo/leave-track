import type { NextRequest } from "next/server";
import { AppError } from "@/lib/api/errors";
import { ok } from "@/lib/api/response";
import { withErrorHandler } from "@/lib/api/with-error-handler";
import { getSession } from "@/lib/auth/session";
import { getPolicyDeps, schedulePolicy } from "@/lib/policies";

/**
 * POST /api/policies — an HR Admin schedules an accrual rate (TASK-039, US-18 AC1): the first
 * policy for an employee and tracked type, or a change from the current (not yet accrued) or a
 * future month. Body: { userId, leaveTypeId, accrualPerMonth, effectiveFrom: "YYYY-MM-01" }.
 *
 * 201 { success: true, data: { version, warnings } } · 400 VALIDATION_ERROR · 401 UNAUTHENTICATED
 * · 403 FORBIDDEN (not HR, or your own policy) · 404 NOT_FOUND · 409 CONFLICT (month already
 * accrued, or a rate is already scheduled for that month)
 */
export const POST = withErrorHandler(async (req: NextRequest) => {
  const session = await getSession();
  if (!session) throw new AppError("UNAUTHENTICATED", "Sign in to continue.");
  const body = await req.json().catch(() => {
    throw new AppError("VALIDATION_ERROR", "The request body must be JSON.");
  });
  const result = await schedulePolicy(session, body, getPolicyDeps());
  return ok(result, { status: 201, headers: { "Cache-Control": "private, no-store" } });
});
