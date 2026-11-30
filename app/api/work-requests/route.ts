import type { NextRequest } from "next/server";
import { AppError } from "@/lib/api/errors";
import { ok } from "@/lib/api/response";
import { withErrorHandler } from "@/lib/api/with-error-handler";
import { getSession } from "@/lib/auth/session";
import { repository } from "@/lib/data/repositories";
import { getWorkRequestDeps, submitWorkRequest } from "@/lib/work-requests";

/**
 * /api/work-requests — Holiday / Rest Day Work Requests (TASK-038 Phase B).
 * GET: the signed-in employee's own requests → 200 { workRequests }.
 * POST: submit. Body: { workDate, hours, compensation: "cto" | "cash", reason } →
 * 201 { request } · 400 (working day, future, too old, invalid) · 401 · 409 (a live request
 * for that date, or no approver). The classification is derived by the server.
 */
export const GET = withErrorHandler(async () => {
  const session = await getSession();
  if (!session) throw new AppError("UNAUTHENTICATED", "Sign in to continue.");
  const workRequests = await repository.listMyWorkRequests(session.userId);
  return ok({ workRequests }, { headers: { "Cache-Control": "private, no-store" } });
});

export const POST = withErrorHandler(async (req: NextRequest) => {
  const session = await getSession();
  if (!session) throw new AppError("UNAUTHENTICATED", "Sign in to continue.");
  const body = await req.json().catch(() => {
    throw new AppError("VALIDATION_ERROR", "The request body must be JSON.");
  });
  const result = await submitWorkRequest(session, body, getWorkRequestDeps());
  return ok(result, { status: 201, headers: { "Cache-Control": "private, no-store" } });
});
