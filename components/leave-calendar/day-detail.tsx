import Link from "next/link";
import { dayNote } from "@/components/leave-calendar/day-notes";
import { LeaveEntry } from "@/components/leave-calendar/leave-entry";
import { hrefFor } from "@/lib/leave-calendar/links";
import type { CalendarView } from "@/lib/leave-calendar/types";

/**
 * TASK-049 — everyone out on one day, in full (the grid shows only the first few, and on a phone
 * only a count). Opened with `?day=`; a plain link closes it.
 */
export function DayDetail({ view }: { view: CalendarView }) {
  const day = view.selectedDay;
  if (!day) return null;
  const note = dayNote(day);
  return (
    <section
      id="day-detail"
      aria-labelledby="day-detail-title"
      className="rounded-lg border bg-card p-4 shadow-xs"
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 id="day-detail-title" className="text-base font-semibold">
            <time dateTime={day.date}>{day.label}</time>
          </h2>
          {note ? <p className="text-sm text-muted-foreground">{note}</p> : null}
        </div>
        <Link
          href={hrefFor(view)}
          className="inline-flex min-h-11 items-center rounded-md px-2 text-sm text-primary underline-offset-4 hover:underline focus-visible:underline focus-visible:outline-2 focus-visible:outline-offset-2"
        >
          Close
          <span className="sr-only"> day details</span>
        </Link>
      </div>
      {day.entries.length === 0 ? (
        <p className="mt-3 text-sm text-muted-foreground">
          Nobody in this view is on leave this day.
        </p>
      ) : (
        <ul aria-label={`Leave on ${day.label}`} className="mt-3 flex flex-col gap-1.5">
          {day.entries.map((e) => (
            <LeaveEntry key={e.requestId} entry={e} />
          ))}
        </ul>
      )}
    </section>
  );
}
