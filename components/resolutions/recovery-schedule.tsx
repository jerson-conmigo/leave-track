import { CalendarClock, CircleCheck } from "lucide-react";
import { sumDays } from "@/lib/data/decimal";
import { formatDays, formatMonth } from "@/lib/format";
import type { RecoveryScheduleRow } from "@/lib/resolutions/types";

/**
 * TASK-036 (US-12 AC3) — the agreed recovery months: each month's deduction and whether the
 * monthly accrual has applied it yet. A list (not a table) so it never overflows at 320px;
 * the state is text, not colour alone.
 */
export function RecoverySchedule({ rows }: { rows: RecoveryScheduleRow[] }) {
  const remaining = sumDays(rows.filter((r) => r.appliedAt === null).map((r) => r.amount));
  return (
    <div className="flex flex-col gap-2 border-t pt-3">
      <h3 id="recovery-schedule-title" className="text-sm font-semibold">
        Recovery schedule
      </h3>
      <p className="text-sm text-muted-foreground">
        {remaining > 0
          ? `${formatDays(remaining)} still to be taken from your future monthly leave.`
          : "Every scheduled deduction has been applied."}
      </p>
      <ul aria-labelledby="recovery-schedule-title" className="flex flex-col divide-y text-sm">
        {rows.map((r) => (
          <li
            key={`${r.resolutionId}:${r.period}`}
            className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 py-2"
          >
            <span className="font-medium">{formatMonth(r.period)}</span>
            <span className="flex items-center gap-2">
              <span className="tabular-nums">−{formatDays(r.amount)}</span>
              {r.appliedAt ? (
                <span className="inline-flex items-center gap-1 text-status-approved-foreground">
                  <CircleCheck aria-hidden className="size-4" />
                  Applied
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-muted-foreground">
                  <CalendarClock aria-hidden className="size-4" />
                  Upcoming
                </span>
              )}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
