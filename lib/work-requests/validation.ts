import { z } from "zod";
import { CONFLICT_DISPOSITIONS, WORK_COMPENSATIONS } from "@/lib/work-requests/types";

/**
 * TASK-038 Phase B — shared by the form and the server (which re-validates). The classification is
 * NOT an input: the server derives it from the date and the holiday calendar.
 */
export const WORK_REQUEST_MAX_DAYS_BACK = 60; // D-3 (default; no future dates)

export const SubmitWorkRequestSchema = z.object({
  workDate: z.iso.date({ error: "Enter the date you worked." }),
  hours: z
    .number({ error: "Enter the hours you worked." })
    .min(0.25, { error: "At least 0.25 hours." })
    .max(24, { error: "At most 24 hours." })
    .refine((v) => Math.round(v * 100) === v * 100, { error: "Use at most 2 decimals." }),
  compensation: z.enum(WORK_COMPENSATIONS, { error: "Choose CTO or cash compensation." }),
  reason: z
    .string()
    .trim()
    .min(3, { error: "Say why you worked (at least 3 characters)." })
    .max(500, { error: "Keep the reason under 500 characters." }),
});
export type SubmitWorkRequestInput = z.infer<typeof SubmitWorkRequestSchema>;

export const DecideWorkRequestSchema = z.discriminatedUnion("decision", [
  z.object({ decision: z.literal("approve") }),
  z.object({
    decision: z.literal("reject"),
    reason: z
      .string()
      .trim()
      .min(3, { error: "Give the employee a reason (at least 3 characters)." })
      .max(500, { error: "Keep the reason under 500 characters." }),
  }),
]);

export const ProcessPayrollSchema = z.object({
  payrollReference: z
    .string()
    .trim()
    .max(100, { error: "Keep the reference under 100 characters." })
    .optional()
    .transform((v) => (v ? v : undefined)),
});

/**
 * TASK-060 — HR records how a leave ↔ work-request conflict on one employee's date is handled.
 * With BOTH records named it is a disposition of an EXISTING conflict (keep_both or follow_up);
 * otherwise it is an exception for a NEW one (keep_both only — the employee then resubmits).
 */
export const RecordConflictExceptionSchema = z.object({
  userId: z.uuid({ error: "Choose the employee." }),
  workDate: z.iso.date({ error: "Enter the date." }),
  disposition: z.enum(CONFLICT_DISPOSITIONS, { error: "Choose how it's handled." }),
  reason: z
    .string()
    .trim()
    .min(3, { error: "Give a reason (at least 3 characters)." })
    .max(500, { error: "Keep the reason under 500 characters." }),
  leaveRequestId: z.uuid().nullish(),
  workRequestId: z.uuid().nullish(),
});
