import { leaveTypeMeta } from "@/components/leave/leave-type-badge";
import { formatDateRange, formatDays } from "@/lib/format";
import type { DayEntry } from "@/lib/leave-calendar/types";
import { cn } from "@/lib/utils";

/**
 * TASK-049 — one person's leave on a day: who, what kind (icon + words), and whether it is
 * still pending. Pending is written out AND drawn dashed — never colour alone. Only the
 * calendar's fields are used: no reason, no decision note, no balance.
 *  - `compact`: a grid cell — name + icon; the type and "Approved" are for screen readers.
 *  - otherwise (list, day detail): name, type, status and the whole request's dates and days.
 */
export function LeaveEntry({ entry, compact = false }: { entry: DayEntry; compact?: boolean }) {
  const { icon: Icon, text, subtle } = leaveTypeMeta(entry.leaveType);
  const pending = entry.status === "pending";
  return (
    <li
      className={cn(
        "flex min-w-0 items-center gap-x-1.5 gap-y-0.5 rounded-md border text-foreground",
        !compact && "flex-wrap",
        subtle,
        pending ? "border-dashed border-foreground/40" : "border-transparent",
        compact ? "flex-nowrap px-1.5 py-0.5 text-xs" : "px-2.5 py-1.5 text-sm",
      )}
    >
      <Icon aria-hidden className={cn("size-3.5 shrink-0", text)} />
      <span className={cn("min-w-0 font-medium wrap-anywhere", compact && "truncate")}>
        {entry.name}
      </span>
      {compact ? (
        <>
          <span className="sr-only">
            , {entry.leaveType}, {pending ? "pending" : "approved"}
          </span>
          {pending ? (
            <span aria-hidden className="shrink-0 text-[0.65rem] font-semibold uppercase">
              Pending
            </span>
          ) : null}
        </>
      ) : (
        <>
          <span>· {entry.leaveType}</span>
          <span className={cn("font-medium", pending ? "uppercase" : "text-muted-foreground")}>
            {pending ? "· Pending approval" : "· Approved"}
          </span>
          <span className="w-full text-xs text-muted-foreground">
            {formatDateRange(entry.startDate, entry.endDate)} · {formatDays(entry.days)}
          </span>
        </>
      )}
    </li>
  );
}
