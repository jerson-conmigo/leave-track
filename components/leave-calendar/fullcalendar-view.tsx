"use client";

import dayGridPlugin from "@fullcalendar/daygrid";
import interactionPlugin from "@fullcalendar/interaction";
import listPlugin from "@fullcalendar/list";
import FullCalendar from "@fullcalendar/react";
import type { DatesSetArg, EventClickArg, EventContentArg } from "@fullcalendar/core";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState, useTransition } from "react";
import { leaveTypeMeta } from "@/components/leave/leave-type-badge";
import type { CalendarEvent, CalendarHolidayNote } from "@/lib/leave-calendar/fullcalendar";
import { calendarHref, type CalendarLinkState } from "@/lib/leave-calendar/links";
import { GRID_ENTRIES_PER_DAY, type CalendarLayout } from "@/lib/leave-calendar/types";
import { cn } from "@/lib/utils";

type ViewType = "dayGridMonth" | "listMonth";
const WIDE = "(min-width: 768px)";

/** The `?layout=` choice wins; otherwise a month grid on wide screens and a list on phones. */
function viewFor(layout: CalendarLayout | null, wide: boolean): ViewType {
  return layout === "list" ? "listMonth" : layout === "grid" || wide ? "dayGridMonth" : "listMonth";
}

function EventBody({ arg }: { arg: EventContentArg }) {
  const { name, leaveType, status } = arg.event.extendedProps as CalendarEvent["extendedProps"];
  const { icon: Icon, text } = leaveTypeMeta(leaveType);
  const pending = status === "pending";
  return (
    <span className="flex min-w-0 items-center gap-1.5 px-1 py-0.5">
      <Icon aria-hidden className={cn("size-3.5 shrink-0", text)} />
      <span className="truncate font-medium">{name}</span>
      {/* Words, not only colour or a dashed border (WCAG 1.4.1). */}
      <span className="sr-only">
        , {leaveType}, {pending ? "pending approval" : "approved"}
      </span>
      {pending ? (
        <span aria-hidden className="shrink-0 text-[0.65rem] font-semibold uppercase">
          Pending
        </span>
      ) : null}
    </span>
  );
}

/**
 * TASK-083 (ADR-LeaveTrack-E021) — the leave calendar, drawn by FullCalendar. The SERVER still
 * decides everything that matters (scope, privacy, Philippine dates): this only draws the events
 * it is given and reports navigation back to the URL (`?month=`, `?day=`, `?layout=`), which stays
 * the single source of truth — a refresh, Back and a shared link land on the same screen.
 */
export function FullCalendarView({
  month,
  today,
  layout,
  events,
  holidays,
  link,
}: {
  /** YYYY-MM */
  month: string;
  /** YYYY-MM-DD in Philippine Time — the calendar's "now". */
  today: string;
  layout: CalendarLayout | null;
  events: CalendarEvent[];
  holidays: Record<string, CalendarHolidayNote>;
  /** The URL state to carry (view, person) when navigating. */
  link: Pick<CalendarLinkState, "scope" | "personId">;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const calendar = useRef<FullCalendar>(null);
  const [wide, setWide] = useState(true);
  const navigate = useCallback(
    (change: Partial<CalendarLinkState>) =>
      startTransition(() =>
        router.replace(calendarHref({ ...link, month, layout, day: null, ...change }), {
          scroll: false,
        }),
      ),
    [router, link, month, layout],
  );

  // The automatic layout follows the screen width (a list on phones).
  useEffect(() => {
    const query = window.matchMedia(WIDE);
    const sync = () => setWide(query.matches);
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);
  const type = viewFor(layout, wide);
  useEffect(() => {
    const api = calendar.current?.getApi();
    if (api && api.view.type !== type) api.changeView(type);
  }, [type]);
  // Back / Forward (or a shared link) changes `month`: follow it.
  useEffect(() => {
    const api = calendar.current?.getApi();
    if (api && api.getDate().toISOString().slice(0, 7) !== month) api.gotoDate(`${month}-01`);
  }, [month]);

  // FullCalendar's generated markup has three accessibility gaps (axe): its chevron icons claim
  // role="img" with no name (the buttons already have one), the "+N more" links announce a popover
  // we don't use (the click opens the day), and each day cell is named by its number only while its
  // content is larger. Fix them as the markup appears.
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const fix = () => {
      el.querySelectorAll(".fc-icon").forEach((i) => {
        i.removeAttribute("role");
        i.setAttribute("aria-hidden", "true");
      });
      el.querySelectorAll(".fc-daygrid-more-link").forEach((l) => {
        for (const a of ["aria-expanded", "aria-haspopup", "aria-controls"]) l.removeAttribute(a);
      });
      el.querySelectorAll("td.fc-daygrid-day[aria-labelledby]").forEach((c) =>
        c.removeAttribute("aria-labelledby"),
      );
    };
    fix();
    const observer = new MutationObserver(fix);
    observer.observe(el, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, []);

  const onDatesSet = (arg: DatesSetArg) => {
    const shown = arg.view.currentStart.toISOString().slice(0, 7);
    // The toolbar's Month grid / List buttons change the view: keep that choice in the URL.
    const chosen: CalendarLayout = arg.view.type === "listMonth" ? "list" : "grid";
    const layoutChanged = arg.view.type !== viewFor(layout, wide);
    if (shown !== month || layoutChanged) {
      navigate({ month: shown, ...(layoutChanged ? { layout: chosen } : {}) });
    }
  };
  const openDay = (date: string) => navigate({ day: date });
  const onEventClick = (arg: EventClickArg) => {
    arg.jsEvent.preventDefault();
    if (arg.event.startStr) openDay(arg.event.startStr.slice(0, 10));
  };

  return (
    <div
      ref={root}
      data-testid="leave-calendar"
      aria-busy={pending || undefined}
      className={cn("lt-calendar", pending && "opacity-70 transition-opacity")}
    >
      <FullCalendar
        ref={calendar}
        plugins={[dayGridPlugin, listPlugin, interactionPlugin]}
        initialView={type}
        initialDate={`${month}-01`}
        now={today}
        timeZone="UTC"
        firstDay={1}
        height="auto"
        fixedWeekCount={false}
        showNonCurrentDates={false}
        dayMaxEvents={GRID_ENTRIES_PER_DAY}
        eventOrder="order"
        eventInteractive
        displayEventTime={false}
        events={events}
        headerToolbar={{
          left: "prev,next today",
          center: "title",
          right: "dayGridMonth,listMonth",
        }}
        // FullCalendar draws its arrows with an icon font embedded as a data: URL, which our CSP
        // (font-src 'self', ADR-E019) refuses. They are redrawn as inline SVG masks in globals.css,
        // which the policy allows (img-src data:), so the policy stays as it is.
        buttonText={{
          today: "Today",
          dayGridMonth: "Month grid",
          listMonth: "List",
        }}
        buttonHints={{
          prev: "Previous month",
          next: "Next month",
          today: "This month",
          dayGridMonth: "Show the month as a grid",
          listMonth: "Show the month as a list",
        }}
        noEventsContent="Nobody in this view is on leave this month."
        datesSet={onDatesSet}
        dateClick={(arg) => openDay(arg.dateStr.slice(0, 10))}
        eventClick={onEventClick}
        moreLinkClick={(arg) => openDay(arg.date.toISOString().slice(0, 10))}
        moreLinkContent={(arg) => `+${arg.num} more`}
        moreLinkHint={(n) => `Show ${n} more people on leave this day`}
        eventContent={(arg) => <EventBody arg={arg} />}
        eventClassNames={(arg) => [
          "lt-event",
          leaveTypeMeta(String(arg.event.extendedProps.leaveType)).subtle,
          arg.event.extendedProps.status === "pending" ? "lt-event-pending" : "",
        ]}
        dayCellClassNames={(arg) => {
          const weekday = arg.date.getUTCDay();
          const off =
            weekday === 0 || weekday === 6 || holidays[arg.date.toISOString().slice(0, 10)];
          return off ? ["lt-day-off"] : [];
        }}
        dayCellContent={(arg) => {
          const date = arg.date.toISOString().slice(0, 10);
          const holiday = holidays[date];
          const weekday = arg.date.getUTCDay();
          const weekend = weekday === 0 || weekday === 6;
          // Written out, so a muted day is never explained by colour alone (WCAG 1.4.1).
          return (
            <>
              <span>{arg.dayNumberText}</span>
              {holiday ? (
                <>
                  <span className="sr-only">
                    , Holiday: {holiday.name}, not counted as a leave day
                  </span>
                  <span aria-hidden className="lt-day-note md:hidden">
                    Hol
                  </span>
                  <span aria-hidden className="lt-day-note hidden md:block">
                    {holiday.name}
                  </span>
                </>
              ) : weekend ? (
                <span className="sr-only">, Weekend, not counted as a leave day</span>
              ) : null}
            </>
          );
        }}
      />
    </div>
  );
}
