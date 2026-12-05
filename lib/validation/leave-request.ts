import { z } from "zod";

/**
 * Leave request input (US-01). Shared by the client form and — on Day 1 — the
 * POST /api/leave-requests handler, which MUST re-validate server-side (AC2).
 */
/** TASK-027 (ARCH D10): the longest request, in calendar days inclusive — the DEFAULT. TASK-040
 *  made it an HR setting (max_request_days, 1–365), checked for new requests only. */
export const MAX_REQUEST_DAYS = 90;
export const maxLengthMessage = (maxDays: number) =>
  `A request can be at most ${maxDays} ${maxDays === 1 ? "day" : "days"}.`;
export const MAX_LENGTH_MESSAGE = maxLengthMessage(MAX_REQUEST_DAYS);
export const OVERLAP_MESSAGE =
  "You already have a pending or approved request for some of these days.";

/** TASK-060 (PRD R-12): a leave day the employee already claimed as holiday / rest day work. */
export const WORK_CONFLICT_MESSAGE =
  "You have a weekend & holiday work request for one of these days. A day can't be both leave and claimed work — change your dates, withdraw the work request, or ask HR to record an exception.";

/** Calendar days in [start, end], inclusive — the same span as lib/format.ts calendarDays. The
 *  90-day maximum stays calendar-based (TASK-038, D9). */
function spanDays(startDate: string, endDate: string): number {
  return Math.round((Date.parse(endDate) - Date.parse(startDate)) / 86_400_000) + 1;
}

const isDate = (value: string) => z.iso.date().safeParse(value).success;
const bothDates = (v: { startDate: string; endDate: string }) =>
  isDate(v.startDate) && isDate(v.endDate);

/** TASK-040: the request schema for a given maximum (HR's setting; default 90). */
export const leaveRequestSchema = (maxDays: number = MAX_REQUEST_DAYS) =>
  z
    .object({
      leaveTypeId: z.uuid({ error: "Choose a leave type." }),
      startDate: z.iso.date({ error: "Enter a valid start date." }),
      endDate: z.iso.date({ error: "Enter a valid end date." }),
      reason: z
        .string()
        .trim()
        .min(3, { error: "Add a short reason (at least 3 characters)." })
        .max(500, { error: "Keep the reason under 500 characters." }),
    })
    // TASK-076: judge the range only when both dates are real — otherwise the date's own message
    // is the whole story. Acceptance is unchanged (an unusable date already fails above).
    .refine((v) => !bothDates(v) || v.endDate >= v.startDate, {
      path: ["endDate"],
      error: "End date can't be before the start date.",
    })
    .refine(
      (v) =>
        !bothDates(v) || v.endDate < v.startDate || spanDays(v.startDate, v.endDate) <= maxDays,
      {
        path: ["endDate"],
        error: maxLengthMessage(maxDays),
      },
    );

/** The default (90-day) schema — OpenAPI and callers without a setting. */
export const LeaveRequestSchema = leaveRequestSchema();
export type LeaveRequestInput = z.infer<typeof LeaveRequestSchema>;

/** Rejection requires a reason (US-03 AC2). */
export const RejectReasonSchema = z
  .string()
  .trim()
  .min(3, { error: "Give the employee a reason (at least 3 characters)." })
  .max(500, { error: "Keep the reason under 500 characters." });

/**
 * Manager decision body (US-03). Reject requires a reason (AC2); approve may
 * carry an optional note. Shared by the route, the server action, and the dialog.
 */
export const DecisionSchema = z.discriminatedUnion(
  "decision",
  [
    z.object({
      decision: z.literal("approve"),
      reason: z
        .string()
        .trim()
        .max(500, { error: "Keep the reason under 500 characters." })
        .optional()
        .transform((v) => (v ? v : undefined)),
    }),
    z.object({ decision: z.literal("reject"), reason: RejectReasonSchema }),
  ],
  { error: "Decision must be approve or reject." },
);

export type DecisionInput = z.infer<typeof DecisionSchema>;
