import type { NextRequest } from "next/server";
import { AppError } from "@/lib/api/errors";
import { ok } from "@/lib/api/response";
import { withErrorHandler } from "@/lib/api/with-error-handler";
import { getSession } from "@/lib/auth/session";
import { repository } from "@/lib/data/repositories";
import { addHoliday, getHolidayDeps } from "@/lib/holidays";

/**
 * /api/holidays — the holiday calendar (TASK-038, D9).
 * GET: every signed-in user (the business-day preview) → 200 { holidays } (live and removed).
 * POST: HR Admins add a national or company holiday. Body: { date, name, kind } →
 * 201 { holiday } · 400 VALIDATION_ERROR · 401 · 403 · 409 CONFLICT (a holiday on that date).
 */
export const GET = withErrorHandler(async () => {
  const session = await getSession();
  if (!session) throw new AppError("UNAUTHENTICATED", "Sign in to continue.");
  const holidays = await repository.listHolidays();
  return ok({ holidays }, { headers: { "Cache-Control": "private, no-store" } });
});

export const POST = withErrorHandler(async (req: NextRequest) => {
  const session = await getSession();
  if (!session) throw new AppError("UNAUTHENTICATED", "Sign in to continue.");
  const body = await req.json().catch(() => {
    throw new AppError("VALIDATION_ERROR", "The request body must be JSON.");
  });
  const result = await addHoliday(session, body, getHolidayDeps());
  return ok(result, { status: 201, headers: { "Cache-Control": "private, no-store" } });
});
