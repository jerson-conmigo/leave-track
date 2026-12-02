import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { monthLabel } from "@/lib/leave-calendar/dates";
import { hrefFor } from "@/lib/leave-calendar/links";
import type { CalendarView } from "@/lib/leave-calendar/types";
import { SCOPE_LABEL } from "@/lib/scope/types";
import { cn } from "@/lib/utils";

const LINK =
  "inline-flex min-h-11 items-center gap-1 rounded-md border px-3 text-sm focus-visible:outline-2 focus-visible:outline-offset-2 md:min-h-9";
const CURRENT = "border-primary bg-primary text-primary-foreground";

/**
 * TASK-049 — view (My leave / My team / Organisation), month (Previous · Next · Today, Philippine
 * dates) and layout links. Plain links: the page is server-rendered, works without JS, and is
 * operable from the keyboard; `aria-current` marks the current choice.
 */
export function CalendarNav({ view }: { view: CalendarView }) {
  const onToday = view.month === view.todayMonth;
  return (
    <div className="flex flex-col gap-3">
      {view.availableScopes.length > 1 ? (
        <nav aria-label="View" className="flex flex-wrap gap-2">
          {view.availableScopes.map((s) => (
            <Link
              key={s}
              href={hrefFor(view, { scope: s, personId: null })}
              aria-current={s === view.scope ? "page" : undefined}
              className={cn(LINK, s === view.scope && CURRENT)}
            >
              {SCOPE_LABEL[s]}
            </Link>
          ))}
        </nav>
      ) : null}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <nav aria-label="Month" className="flex flex-wrap items-center gap-2">
          <Link href={hrefFor(view, { month: view.prevMonth })} className={LINK}>
            <ChevronLeft aria-hidden className="size-4" />
            Previous
            <span className="sr-only"> month, {monthLabel(view.prevMonth)}</span>
          </Link>
          <h2 className="min-w-0 px-1 text-lg font-semibold">{view.monthLabel}</h2>
          <Link href={hrefFor(view, { month: view.nextMonth })} className={LINK}>
            Next
            <span className="sr-only"> month, {monthLabel(view.nextMonth)}</span>
            <ChevronRight aria-hidden className="size-4" />
          </Link>
          {onToday ? null : (
            <Link href={hrefFor(view, { month: view.todayMonth })} className={LINK}>
              Today
              <span className="sr-only">, {monthLabel(view.todayMonth)}</span>
            </Link>
          )}
        </nav>

        <nav aria-label="Layout" className="flex gap-2">
          {(["grid", "list"] as const).map((layout) => (
            <Link
              key={layout}
              href={hrefFor(view, { layout })}
              aria-current={view.layout === layout ? "page" : undefined}
              className={cn(LINK, view.layout === layout && CURRENT)}
            >
              {layout === "grid" ? "Month grid" : "List"}
            </Link>
          ))}
        </nav>
      </div>
    </div>
  );
}
