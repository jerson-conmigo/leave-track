import { AppError } from "@/lib/api/errors";
import { ok } from "@/lib/api/response";
import { withErrorHandler } from "@/lib/api/with-error-handler";
import { getSession } from "@/lib/auth/session";
import { getHrSettings, getSettingsDeps } from "@/lib/settings";

/**
 * GET /api/settings — HR Admins: every operational setting's current value (stored or default),
 * whether HR has set it, and the recent change history (TASK-040). 200 · 401 · 403.
 */
export const GET = withErrorHandler(async () => {
  const session = await getSession();
  if (!session) throw new AppError("UNAUTHENTICATED", "Sign in to continue.");
  const result = await getHrSettings(session, getSettingsDeps());
  return ok(result, { headers: { "Cache-Control": "private, no-store" } });
});
