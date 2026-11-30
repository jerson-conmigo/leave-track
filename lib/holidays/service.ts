import { AppError } from "@/lib/api/errors";
import type { Session } from "@/lib/auth/session";
import { todayUtc } from "@/lib/data/dates";
import type { Holiday } from "@/lib/data/types";
import type { HolidayStore } from "@/lib/holidays/store";
import { AddHolidaySchema, RemoveHolidaySchema } from "@/lib/holidays/validation";
import { logger } from "@/lib/logger";

export type HolidayDeps = { store: HolidayStore; now?: Date };

function requireHr(session: Pick<Session, "role">) {
  if (session.role !== "hr_admin") {
    throw new AppError("FORBIDDEN", "Only HR Admins can change the holiday calendar.");
  }
}

/**
 * TASK-038 (P-A1) — an HR Admin adds a Philippine national holiday (from the year's official
 * proclamation) or a company holiday. It changes the business-day count of requests submitted
 * FROM NOW ON only: every existing request keeps the count stored at its submission.
 * One live holiday per date → 409.
 */
export async function addHoliday(
  session: Pick<Session, "userId" | "role">,
  rawInput: unknown,
  { store }: HolidayDeps,
): Promise<{ holiday: Holiday }> {
  requireHr(session);
  const parsed = AddHolidaySchema.safeParse(rawInput);
  if (!parsed.success) {
    throw new AppError("VALIDATION_ERROR", parsed.error.issues[0]?.message ?? "Invalid holiday.");
  }
  const holiday = await store.add({ ...parsed.data, actorId: session.userId });
  logger.info(
    { event: "holiday.added", holidayId: holiday.id, date: holiday.date, by: session.userId },
    "holiday added",
  );
  return { holiday };
}

/**
 * TASK-038 (P-A4) — remove a holiday entered by mistake, only BEFORE its date (the database
 * refuses it afterwards). It stays listed, marked removed; stored request counts never change.
 */
export async function removeHoliday(
  session: Pick<Session, "userId" | "role">,
  rawInput: unknown,
  { store, now = new Date() }: HolidayDeps,
): Promise<{ holiday: Holiday }> {
  requireHr(session);
  const parsed = RemoveHolidaySchema.safeParse(rawInput);
  if (!parsed.success) {
    throw new AppError("VALIDATION_ERROR", parsed.error.issues[0]?.message ?? "Invalid request.");
  }
  const outcome = await store.remove({
    id: parsed.data.id,
    actorId: session.userId,
    today: todayUtc(now),
  });
  if (!outcome.ok) {
    if (outcome.reason === "not_found")
      throw new AppError("NOT_FOUND", "That holiday doesn't exist.");
    throw new AppError("CONFLICT", "That holiday was already removed.");
  }
  logger.info(
    { event: "holiday.removed", holidayId: outcome.holiday.id, by: session.userId },
    "holiday removed",
  );
  return { holiday: outcome.holiday };
}
