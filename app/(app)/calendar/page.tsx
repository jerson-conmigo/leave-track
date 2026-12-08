import { Info } from "lucide-react";
import type { Metadata } from "next";
import { DayDetail } from "@/components/leave-calendar/day-detail";
import { FullCalendarView } from "@/components/leave-calendar/fullcalendar-lazy";
import { PageHeader } from "@/components/layout/page-header";
import { PersonPicker } from "@/components/scope/person-picker";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { UrlTabs } from "@/components/ui/url-tabs";
import { SCOPE_LABEL } from "@/lib/scope/types";
import { requireSession } from "@/lib/auth/session";
import { getCalendarDeps, loadCalendar } from "@/lib/leave-calendar";
import { holidaysByDate, toCalendarEvents } from "@/lib/leave-calendar/fullcalendar";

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

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-5">
      <PageHeader title="Calendar" description={DESCRIPTION[view.scope]} />
      <UrlTabs
        path="/calendar"
        param="view"
        defaultInUrl
        tabs={view.availableScopes.map((s) => ({ id: s, label: SCOPE_LABEL[s] }))}
        current={view.scope}
        keep={{ month: view.month, layout: view.layout ?? undefined }}
        label="Calendar view"
      >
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
        <FullCalendarView
          month={view.month}
          today={view.today}
          layout={view.layout}
          events={toCalendarEvents(view)}
          holidays={holidaysByDate(view)}
          link={{ scope: view.scope, personId: view.person?.id ?? null }}
        />
      </UrlTabs>
    </div>
  );
}
