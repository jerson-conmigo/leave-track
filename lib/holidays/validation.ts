import { z } from "zod";
import { HOLIDAY_KINDS } from "@/lib/data/types";

/**
 * TASK-038 — an HR-entered holiday (shared by the dialog and the server, which re-validates).
 * National holidays come from the year's official proclamation (regular or special
 * non-working); company holidays are the company's own. One live holiday per date.
 */
export const HOLIDAY_KIND_LABEL: Record<(typeof HOLIDAY_KINDS)[number], string> = {
  regular: "Regular holiday",
  special_non_working: "Special non-working holiday",
  company: "Company holiday",
};

export const AddHolidaySchema = z.object({
  date: z.iso.date({ error: "Enter a valid date." }),
  name: z
    .string()
    .trim()
    .min(2, { error: "Name the holiday (at least 2 characters)." })
    .max(100, { error: "Keep the name under 100 characters." }),
  kind: z.enum(HOLIDAY_KINDS, { error: "Choose the kind of holiday." }),
});
export type AddHolidayInput = z.infer<typeof AddHolidaySchema>;

export const RemoveHolidaySchema = z.object({ id: z.uuid({ error: "Unknown holiday." }) });
