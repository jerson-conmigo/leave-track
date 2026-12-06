import { CalendarOff } from "lucide-react";
import { EmptyState } from "@/components/leave/empty-state";
import { dayNote } from "@/components/leave-calendar/day-notes";
import { LeaveEntry } from "@/components/leave-calendar/leave-entry";
import type { CalendarView } from "@/lib/leave-calendar/types";
import { cn } from "@/lib/utils";

/**
 * TASK-049 — the same leave as the grid, as a list: every day that has leave, in order, with who
 * and what. The default on mobile (and always available with `?layout=list`). A real ordered
 * list of headed days — easy to read by screen reader and keyboard, and never wider than the screen.
 */
export function MonthList({ view, className }: { view: CalendarView; className?: string }) {
  const days = view.days.filter((d) => d.entries.length > 0);
  if (days.length === 0) {
    return (
      <EmptyState
        icon={CalendarOff}
        title="No leave this month"
        description={`Nobody in this view has approved or pending leave in ${view.monthLabel}.`}
        className={className}
      />
    );
  }
  return (
    <ol
      aria-label={`Leave by day, ${view.monthLabel}`}
      className={cn("flex flex-col gap-4", className)}
    >
      {days.map((day) => {
        const note = dayNote(day);
        return (
          <li key={day.date} className="rounded-lg border bg-card p-3 shadow-xs">
            <h3 className="text-sm font-semibold">
              <time dateTime={day.date}>{day.label}</time>
              {day.isToday ? (
                <span className="ml-2 font-normal text-muted-foreground">Today</span>
              ) : null}
            </h3>
            {note ? <p className="text-xs text-muted-foreground">{note}</p> : null}
            <ul aria-label={`Leave on ${day.label}`} className="mt-2 flex flex-col gap-1.5">
              {day.entries.map((e) => (
                <LeaveEntry key={e.requestId} entry={e} />
              ))}
            </ul>
          </li>
        );
      })}
    </ol>
  );
}
