import { Users } from "lucide-react";
import Link from "next/link";
import { dayNote } from "@/components/leave-calendar/day-notes";
import { LeaveEntry } from "@/components/leave-calendar/leave-entry";
import { WEEKDAY_NAMES, WEEKDAY_SHORT } from "@/lib/leave-calendar/dates";
import { hrefFor } from "@/lib/leave-calendar/links";
import {
  type CalendarDay,
  type CalendarView,
  GRID_ENTRIES_PER_DAY,
} from "@/lib/leave-calendar/types";
import { cn } from "@/lib/utils";

const FOCUS =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:relative focus-visible:z-10";

/**
 * TASK-049 — the month as a real table: a caption, weekday column headers (Monday first), one
 * cell per day. The same data as the list. On wide screens each cell lists up to three people and
 * "+N more"; below `md` a cell is compact — the day number and how many people are out (a link to
 * that day's detail) — so seven columns fit a 320px screen with no horizontal scroll.
 * Weekends and holidays are muted AND written out; "today" is a filled number, not just a colour.
 */
export function MonthGrid({ view, className }: { view: CalendarView; className?: string }) {
  return (
    <table className={cn("w-full table-fixed border-collapse", className)}>
      <caption className="sr-only">
        Leave in {view.monthLabel}. Weekends and holidays are marked; days with leave link to the
        day&apos;s details.
      </caption>
      <thead>
        <tr>
          {WEEKDAY_NAMES.map((full, i) => (
            <th
              key={full}
              scope="col"
              className="border-b pb-1.5 text-xs font-medium text-muted-foreground"
            >
              {/* A letter on a phone (seven columns at 200% text), the short name from md up. */}
              <span aria-hidden className="md:hidden">
                {WEEKDAY_SHORT[i]!.slice(0, 1)}
              </span>
              <span aria-hidden className="hidden md:inline">
                {WEEKDAY_SHORT[i]}
              </span>
              <span className="sr-only">{full}</span>
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {view.weeks.map((week) => (
          <tr key={week.find((c) => c)?.date ?? "blank"}>
            {week.map((day, i) =>
              day ? (
                <DayCell key={day.date} day={day} view={view} />
              ) : (
                <td key={`pad-${i}`} aria-hidden className="border bg-muted/30" />
              ),
            )}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function DayCell({ day, view }: { day: CalendarDay; view: CalendarView }) {
  const note = dayNote(day);
  const muted = day.kind !== "working";
  const shown = day.entries.slice(0, GRID_ENTRIES_PER_DAY);
  const overflow = day.entries.length - shown.length;
  const count = day.entries.length;
  const detail = `${hrefFor(view, { day: day.date })}#day-detail`;
  const out = `${count} ${count === 1 ? "person" : "people"} out`;
  return (
    <td className={cn("h-px border align-top", muted && "bg-muted/50")}>
      <div className="flex min-h-[4.25rem] min-w-0 flex-col gap-1 overflow-hidden p-1 md:min-h-28 md:p-1.5">
        <div className="flex items-start justify-between gap-1">
          <span
            aria-current={day.isToday ? "date" : undefined}
            className={cn(
              "inline-flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-medium md:text-sm",
              day.isToday && "bg-primary text-primary-foreground",
            )}
          >
            {day.dayNumber}
            <span className="sr-only">
              {day.isToday ? ", today" : ""}
              {note ? `, ${note}, not counted as a leave day` : ""}
            </span>
          </span>
          {day.holiday ? (
            <>
              <span
                aria-hidden
                className="text-[0.6rem] leading-tight font-semibold uppercase md:hidden"
              >
                Hol
              </span>
              <span
                aria-hidden
                className="hidden min-w-0 text-[0.65rem] leading-tight wrap-anywhere md:block"
              >
                Holiday: {day.holiday.name}
              </span>
            </>
          ) : null}
        </div>
        {count > 0 ? (
          <>
            <ul
              aria-label={`Leave on ${day.label}`}
              className="hidden min-w-0 flex-col gap-1 md:flex"
            >
              {shown.map((e) => (
                <LeaveEntry key={e.requestId} entry={e} compact />
              ))}
            </ul>
            {/* Below md: a count that opens the day (the chips don't fit a phone). */}
            <Link
              href={detail}
              className={cn(
                "inline-flex min-h-11 items-center justify-center gap-1 rounded-md bg-primary/10 text-xs font-semibold md:hidden",
                FOCUS,
              )}
            >
              <Users aria-hidden className="size-3" />
              {count}
              <span className="sr-only">
                {" "}
                {out} on {day.label}
              </span>
            </Link>
            {/* md and up: "+N more" only when the cell can't list everyone. */}
            {overflow > 0 ? (
              <Link
                href={detail}
                className={cn(
                  "hidden min-h-11 items-center rounded-md px-1 text-xs font-medium text-primary underline-offset-4 hover:underline md:inline-flex",
                  FOCUS,
                )}
              >
                +{overflow} more
                <span className="sr-only">
                  {" "}
                  on {day.label} ({out})
                </span>
              </Link>
            ) : null}
          </>
        ) : null}
      </div>
    </td>
  );
}
