/**
 * Date-only arithmetic. The business-rule CLOCKS (today, the month, the day of an instant) are
 * Philippine Time and live in lib/time.ts (TASK-065); the SQL twins use `public.pht_date()`.
 */

/** YYYY-MM-DD `days` calendar days before `date` (UTC arithmetic on a date-only value). */
export function daysBefore(date: string, days: number): string {
  return new Date(Date.parse(`${date}T00:00:00Z`) - days * 86_400_000).toISOString().slice(0, 10);
}
