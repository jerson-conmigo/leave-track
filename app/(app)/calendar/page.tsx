import { Info } from "lucide-react";
import type { Metadata } from "next";
import { CalendarNav } from "@/components/leave-calendar/calendar-nav";
import { DayDetail } from "@/components/leave-calendar/day-detail";
import { MonthGrid } from "@/components/leave-calendar/month-grid";
import { MonthList } from "@/components/leave-calendar/month-list";
import { PageHeader } from "@/components/layout/page-header";
import { PersonPicker } from "@/components/scope/person-picker";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { requireSession } from "@/lib/auth/session";
import { getCalendarDeps, loadCalendar } from "@/lib/leave-calendar";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Calendar" };

const DESCRIPTION = {
  me: "Your own approved and pending leave, by day.",
  team: "Approved and pending leave of the people who report to you, by day.",
  org: "Approved and pending leave across the organisation, by day.",
} as const;

/**
 * TASK-049 (US-22) — who is out, and when, for exactly the people this role may see (own / direct
 * reports / organisation). The scope comes from the session and is enforced again in SQL; `?view=`,
 * `?month=`, `?person=`, `?layout=` and `?day=` only choose among what the role may open. Approved
 * and pending leave only — never a reason or a decision note. Dates are Philippine dates; a month
 * grid on wide screens and a list on phones (`?layout=` overrides), both from the same data.
 */
export default async function CalendarPage({ searchParams }: PageProps<"/calendar">) {
  const session = await requireSession();
  const view = await loadCalendar(session, await searchParams, getCalendarDeps());

  // Visible = the element's OWN display (`table` for the grid, `flex` for the list): forcing
  // `block` would break table-fixed columns and the list's spacing.
  const gridClass =
    view.layout === "list" ? "hidden" : view.layout === "grid" ? "table" : "hidden md:table";
  const listClass =
    view.layout === "grid" ? "hidden" : view.layout === "list" ? "flex" : "md:hidden";

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-5">
      <PageHeader title="Calendar" description={DESCRIPTION[view.scope]} />
      <CalendarNav view={view} />
      <PersonPicker
        action="/calendar"
        hidden={{
          view: view.scope,
          month: view.month,
          ...(view.layout ? { layout: view.layout } : {}),
        }}
        members={view.members}
        personId={view.person?.id ?? null}
        id="calendar-person"
      />
      <p className="text-sm wrap-anywhere text-muted-foreground">{view.summary}</p>
      {view.truncated ? (
        <Alert role="status">
          <Info aria-hidden />
          <AlertDescription>
            Showing the first {view.limit} leave requests of {view.monthLabel}. Pick a person or
            your team to narrow it down.
          </AlertDescription>
        </Alert>
      ) : null}
      <DayDetail view={view} />
      <MonthGrid view={view} className={cn(gridClass)} />
      <MonthList view={view} className={cn(listClass)} />
    </div>
  );
}
