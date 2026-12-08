import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { DayDetail } from "@/components/leave-calendar/day-detail";
import { LeaveEntry } from "@/components/leave-calendar/leave-entry";
import { USER_IDS } from "@/lib/data/mock/fixtures";
import { holidaysByDate, toCalendarEvents } from "@/lib/leave-calendar/fullcalendar";
import { calendarHref, hrefFor } from "@/lib/leave-calendar/links";
import { loadCalendar } from "@/lib/leave-calendar/service";
import type { CalendarEntry } from "@/lib/leave-calendar/types";

/**
 * TASK-049 (AC2/AC3) — the calendar's markup. The grid is a real table (caption, scoped weekday
 * headers, one cell per day); the list is an ordered list of headed days; both carry the same
 * entries; pending is written AND dashed; weekends and holidays are words; every link has a name
 * that contains its visible text; nothing private is rendered. (Layout at 320px, keyboard use and
 * axe are in e2e/calendar-page.mobile.spec.ts.)
 */
const NOW = new Date("2026-12-02T10:00:00Z");
const entry = (over: Partial<CalendarEntry> & Pick<CalendarEntry, "requestId">): CalendarEntry => ({
  userId: USER_IDS.ana,
  userName: "Ana Reyes",
  leaveType: "Vacation",
  status: "approved",
  startDate: "2026-12-07",
  endDate: "2026-12-09",
  days: 3,
  chargedDates: ["2026-12-07", "2026-12-08", "2026-12-09"],
  ...over,
});
const four = (name: string, id: string) =>
  entry({
    requestId: id,
    userName: name,
    chargedDates: ["2026-12-10"],
    startDate: "2026-12-10",
    endDate: "2026-12-10",
    days: 1,
  });

async function viewOf(_unused: object = {}, params: Record<string, unknown> = {}) {
  return loadCalendar(
    { userId: USER_IDS.ben, role: "manager" },
    { month: "2026-12", ...params },
    {
      now: NOW,
      store: {
        get: async () => ({
          people: 5,
          members: [{ id: USER_IDS.ana, name: "Ana Reyes" }],
          entries: [
            entry({ requestId: "1" }),
            entry({
              requestId: "2",
              userName: "Jordan Lee",
              status: "pending",
              leaveType: "Sick",
              startDate: "2026-12-08",
              endDate: "2026-12-08",
              days: 1,
              chargedDates: ["2026-12-08"],
            }),
            four("Ann", "3"),
            four("Bea", "4"),
            four("Cy", "5"),
            four("Dee", "6"),
          ],
          truncated: false,
          holidays: [{ date: "2026-12-25", name: "Christmas Day", kind: "regular" }],
        }),
      },
    },
  );
}
const html = (el: Parameters<typeof renderToStaticMarkup>[0]) => renderToStaticMarkup(el);
const view = await viewOf();

describe("what FullCalendar draws (TASK-083)", () => {
  const events = toCalendarEvents(view);

  it("is one all-day event per person per CHARGED day, as plain YYYY-MM-DD strings", () => {
    expect(events.every((e) => e.allDay && /^\d{4}-\d{2}-\d{2}$/.test(e.start))).toBe(true);
    const byDay = (d: string) => events.filter((e) => e.start === d).map((e) => e.title);
    expect(byDay("2026-12-07")).toEqual(["Ana Reyes"]);
    expect(byDay("2026-12-08").sort()).toEqual(["Ana Reyes", "Jordan Lee"]);
    expect(byDay("2026-12-10").sort()).toEqual(["Ann", "Bea", "Cy", "Dee"]);
    // 3 + 1 charged days of the first two requests, plus four people on the 10th
    expect(events).toHaveLength(3 + 1 + 4);
    expect(new Set(events.map((e) => e.id)).size).toBe(events.length);
  });

  it("carries status and type for the words next to the colour, in the day's own order", () => {
    const day = events.filter((e) => e.start === "2026-12-08");
    expect(day.map((e) => e.extendedProps.order)).toEqual([0, 1]);
    expect(day.find((e) => e.title === "Jordan Lee")!.extendedProps).toMatchObject({
      status: "pending",
      leaveType: "Sick",
    });
    // approved first, then pending
    expect(day[0]!.extendedProps.status).toBe("approved");
  });

  it("marks holidays by date (words in the day cell), and weekends carry no events", () => {
    expect(holidaysByDate(view)["2026-12-25"]).toMatchObject({ name: "Christmas Day" });
    const days = new Map(view.days.map((d) => [d.date, d]));
    expect(
      events.every(
        (e) => days.get(e.start)!.kind !== "weekend" && days.get(e.start)!.kind !== "holiday",
      ),
    ).toBe(true);
  });
});

describe("the day detail", () => {
  it("lists everyone out that day, in full", () => {
    const out = html(
      createElement(DayDetail, {
        view: { ...view, selectedDay: view.days.find((d) => d.date === "2026-12-10")! },
      }),
    );
    const names = new Set(
      [...out.matchAll(/(Ana Reyes|Jordan Lee|Ann|Bea|Cy|Dee)/g)].map((m) => m[1]),
    );
    expect(names).toEqual(new Set(["Ann", "Bea", "Cy", "Dee"]));
  });
});

describe("an entry", () => {
  it("pending is written out AND dashed; approved says so for screen readers", () => {
    const pending = html(
      createElement(
        "ul",
        null,
        createElement(LeaveEntry, {
          entry: {
            requestId: "p",
            userId: "u",
            name: "Jordan Lee",
            leaveType: "Sick",
            status: "pending",
            startDate: "2026-12-08",
            endDate: "2026-12-08",
            days: 1,
          },
        }),
      ),
    );
    expect(pending).toContain("border-dashed");
    expect(pending).toContain("Pending approval");
    const approved = html(
      createElement(
        "ul",
        null,
        createElement(LeaveEntry, {
          compact: true,
          entry: {
            requestId: "a",
            userId: "u",
            name: "Ana Reyes",
            leaveType: "Vacation",
            status: "approved",
            startDate: "2026-12-07",
            endDate: "2026-12-09",
            days: 3,
          },
        }),
      ),
    );
    expect(approved).not.toContain("border-dashed");
    expect(approved).toContain(", Vacation, approved");
  });

  it("shows the whole request's stored days and dates (never a recount)", () => {
    const out = html(
      createElement(
        "ul",
        null,
        createElement(LeaveEntry, {
          entry: {
            requestId: "a",
            userId: "u",
            name: "Ana Reyes",
            leaveType: "Vacation",
            status: "approved",
            startDate: "2026-12-30",
            endDate: "2027-01-05",
            days: 5,
          },
        }),
      ),
    );
    expect(out).toContain("Dec 30, 2026 – Jan 5, 2027");
    expect(out).toContain("5 days");
  });
});

describe("navigation links", () => {
  it("switching view drops the person", () => {
    expect(hrefFor(view, { scope: "me", personId: null })).not.toContain("person=");
    expect(
      calendarHref({
        scope: "team",
        month: "2026-12",
        personId: "p",
        layout: "list",
        day: "2026-12-03",
      }),
    ).toBe("/calendar?view=team&month=2026-12&person=p&layout=list&day=2026-12-03");
  });
});

describe("nothing private reaches the HTML", () => {
  it("no reason, decision note, balance or email is rendered anywhere", async () => {
    const v = await viewOf({}, { day: "2026-12-10" });
    const out = html(createElement(DayDetail, { view: v })) + JSON.stringify(toCalendarEvents(v));
    expect(out).not.toMatch(/reason|decision|balance|@leavetrack\.test|SECRET/i);
  });
});
