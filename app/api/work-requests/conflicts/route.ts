import { AppError } from "@/lib/api/errors";
import { ok } from "@/lib/api/response";
import { withErrorHandler } from "@/lib/api/with-error-handler";
import { getSession } from "@/lib/auth/session";
import { getWorkRequestDeps, listOpenConflicts } from "@/lib/work-requests";

/**
 * GET /api/work-requests/conflicts — HR Admins: existing leave ↔ work-request conflicts with no
 * exception or disposition yet (TASK-060). 200 { conflicts } · 401 · 403.
 */
export const GET = withErrorHandler(async () => {
  const session = await getSession();
  if (!session) throw new AppError("UNAUTHENTICATED", "Sign in to continue.");
  const conflicts = await listOpenConflicts(session, getWorkRequestDeps());
  return ok({ conflicts }, { headers: { "Cache-Control": "private, no-store" } });
});
