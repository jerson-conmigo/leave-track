import { AppError } from "@/lib/api/errors";
import { ok } from "@/lib/api/response";
import { withErrorHandler } from "@/lib/api/with-error-handler";
import { getSession } from "@/lib/auth/session";
import { getIdentityChangeDeps, listIdentityQueue } from "@/lib/identity-changes";

/** GET /api/identity-changes — HR's queue of open email / name changes (TASK-045, AC2). 200 · 401 · 403. */
export const GET = withErrorHandler(async () => {
  const session = await getSession();
  if (!session) throw new AppError("UNAUTHENTICATED", "Sign in to continue.");
  const requests = await listIdentityQueue(session, getIdentityChangeDeps());
  return ok({ requests }, { headers: { "Cache-Control": "private, no-store" } });
});
