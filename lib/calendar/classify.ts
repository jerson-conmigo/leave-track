import { isWeekend } from "@/lib/calendar/business-days";
import type { HolidayKind } from "@/lib/data/types";

/**
 * TASK-038 Phase B (ADR-LeaveTrack-E009) — what kind of day a work date is, from the weekday and
 * the LIVE holiday on that date (Phase A calendar). Never chosen by the employee. A rest day is
 * Saturday or Sunday for everyone (one region, no per-employee schedules); a rest day that is also
 * a holiday gets the combined value so HR/payroll can apply the right treatment (D-9).
 * null = an ordinary working day (no work request).
 */
export const WORK_CLASSIFICATIONS = [
  "rest_day",
  "regular_holiday",
  "special_non_working_holiday",
  "company_holiday",
  "rest_day_regular_holiday",
  "rest_day_special_holiday",
  "rest_day_company_holiday",
] as const;
export type WorkClassification = (typeof WORK_CLASSIFICATIONS)[number];

export const WORK_CLASSIFICATION_LABEL: Record<WorkClassification, string> = {
  rest_day: "Weekend / rest day",
  regular_holiday: "Regular holiday",
  special_non_working_holiday: "Special non-working holiday",
  company_holiday: "Company holiday",
  rest_day_regular_holiday: "Rest day + regular holiday",
  rest_day_special_holiday: "Rest day + special non-working holiday",
  rest_day_company_holiday: "Rest day + company holiday",
};

const HOLIDAY: Record<HolidayKind, "regular" | "special" | "company"> = {
  regular: "regular",
  special_non_working: "special",
  company: "company",
};

export function classifyWorkDate(
  date: string,
  holiday: { kind: HolidayKind } | null,
): WorkClassification | null {
  const rest = isWeekend(date);
  if (!holiday) return rest ? "rest_day" : null;
  const h = HOLIDAY[holiday.kind];
  if (rest) return `rest_day_${h}_holiday` as WorkClassification;
  return h === "special" ? "special_non_working_holiday" : (`${h}_holiday` as WorkClassification);
}
