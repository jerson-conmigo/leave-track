import { z } from "zod";

/**
 * TASK-039 — schedule an accrual rate (shared by the dialog and the server, which re-validates).
 * The rate fits numeric(5,2): 0–999.99 with at most 2 decimals. The month is YYYY-MM-01; the
 * service also checks it is not in the past and at most POLICY_MAX_MONTHS_AHEAD ahead, and the
 * database refuses a month that has already been accrued.
 */
export const POLICY_MAX_MONTHS_AHEAD = 24;

export const SchedulePolicySchema = z.object({
  userId: z.uuid({ error: "Choose an employee." }),
  leaveTypeId: z.uuid({ error: "Choose a leave type." }),
  accrualPerMonth: z
    .number({ error: "Enter the days accrued per month." })
    .min(0, { error: "The monthly accrual can't be negative." })
    .max(999.99, { error: "That's more than 999.99 days a month." })
    .refine((v) => Math.round(v * 100) === v * 100, { error: "Use at most 2 decimals." }),
  effectiveFrom: z
    .string()
    .regex(/^\d{4}-(0[1-9]|1[0-2])-01$/, { error: "Choose the first day of a month." }),
});
export type SchedulePolicyInput = z.infer<typeof SchedulePolicySchema>;

export const WithdrawPolicySchema = z.object({
  versionId: z.uuid({ error: "Unknown policy version." }),
});

/** YYYY-MM-01 `months` after `period`. */
export function addMonths(period: string, months: number): string {
  const [y, m] = period.split("-").map(Number) as [number, number];
  return new Date(Date.UTC(y, m - 1 + months, 1)).toISOString().slice(0, 10);
}
