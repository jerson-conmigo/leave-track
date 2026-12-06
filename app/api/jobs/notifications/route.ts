import type { NextRequest } from "next/server";
import { AppError } from "@/lib/api/errors";
import { ok } from "@/lib/api/response";
import { withErrorHandler } from "@/lib/api/with-error-handler";
import { isCronAuthorized } from "@/lib/jobs/cron-auth";
import { getNudgeDeps, runNotificationNudges } from "@/lib/notifications";

/**
 * /api/jobs/notifications — daily in-app nudges and the missed-accrual alert (TASK-037, US-17
 * AC4, ADR-LeaveTrack-E007). Vercel Cron (GET, 04:00 UTC, after accrual and expiry); POST for
 * manual runs. Bearer CRON_SECRET is checked FIRST, before any database access, and fails
 * closed. Public in proxy.ts (cron has no session cookie). Idempotent per UTC day. No email —
 * outbox delivery is TASK-058.
 *
 * 200 { success: true, data: { approvalReminders, resolutionReminders, accrualAlerts } } · 401
 */
const handler = withErrorHandler(async (req: NextRequest) => {
  if (!isCronAuthorized(req, "notifications")) {
    throw new AppError("UNAUTHENTICATED", "Unauthorized.");
  }
  const result = await runNotificationNudges(getNudgeDeps());
  return ok(result, { headers: { "Cache-Control": "no-store" } });
});

export const GET = handler;
export const POST = handler;
