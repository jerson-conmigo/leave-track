import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { CalendarNav } from "@/components/leave-calendar/calendar-nav";
import { DayDetail } from "@/components/leave-calendar/day-detail";
import { LeaveEntry } from "@/components/leave-calendar/leave-entry";
import { MonthGrid } from "@/components/leave-calendar/month-grid";
import { MonthList } from "@/components/leave-calendar/month-list";
import { USER_IDS } from "@/lib/data/mock/fixtures";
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

describe("the grid is a real table", () => {
  const out = html(createElement(MonthGrid, { view }));

  it("has a caption, Monday-first scoped column headers, and a cell per day", () => {
    expect(out).toMatch(/<caption class="sr-only">Leave in December 2026/);
    const heads = [...out.matchAll(/<th scope="col"[^>]*>(.*?)<\/th>/g)].map((m) =>
      m[1]!
        .replace(/<[^>]+>/g, " ")
        .replace(/\s+/g, " ")
        .trim(),
    );
    expect(heads).toEqual([
      "M Mon Monday",
      "T Tue Tuesday",
      "W Wed Wednesday",
      "T Thu Thursday",
      "F Fri Friday",
      "S Sat Saturday",
      "S Sun Sunday",
    ]);
    // December 2026: 5 weeks × 7 = 35 cells, 31 of them real days
    expect([...out.matchAll(/<tr>/g)]).toHaveLength(1 + 5);
    expect([...out.matchAll(/aria-hidden="true" class="border bg-muted\/30"/g)]).toHaveLength(4);
  });

  it("weekends and holidays are WORDS for screen readers and a visible Holiday label — not colour only", () => {
    expect(out).toContain(", Weekend, not counted as a leave day");
    expect(out).toContain("Holiday: Christmas Day");
    expect(out).toMatch(/, Holiday: Christmas Day, not counted as a leave day/);
  });

  it("today is a filled number AND announced; only the real today", () => {
    expect([...out.matchAll(/aria-current="date"/g)]).toHaveLength(1);
    expect(out).toMatch(/aria-current="date"[^>]*>2<span class="sr-only">, today/);
  });

  it("wide cells list up to three people and offer '+N more' with a name that contains it", () => {
    // 10 Dec has four people: three shown, then "+1 more"
    expect(out).toContain("+1 more");
    expect(out).toMatch(
      /\+1 more<span class="sr-only"> on Thursday 10 December 2026 \(4 people out\)/,
    );
    const day = out.slice(out.indexOf("Leave on Thursday 10 December 2026"));
    expect(day.match(/<li /g)!.length).toBeGreaterThanOrEqual(3);
  });

  it("the compact (mobile) link says how many are out, and its name contains its visible count", () => {
    expect(out).toMatch(
      /<a [^>]*href="[^"]*day=2026-12-10[^"]*#day-detail"[^>]*>(?:<svg.*?<\/svg>)?4<span class="sr-only"> 4 people out on Thursday 10 December 2026/,
    );
  });

  it("days without leave have no link (fewer tab stops)", () => {
    const links = [...out.matchAll(/<a [^>]*href="[^"]*day=(\d{4}-\d{2}-\d{2})/g)].map((m) => m[1]);
    expect(new Set(links)).toEqual(
      new Set(["2026-12-07", "2026-12-08", "2026-12-09", "2026-12-10"]),
    );
  });
});

describe("the list shows the same leave", () => {
  const out = html(createElement(MonthList, { view }));

  it("is an ordered list of headed days, only days with leave", () => {
    expect(out).toMatch(/<ol aria-label="Leave by day, December 2026"/);
    const heads = [...out.matchAll(/<h3[^>]*><time[^>]*>(.*?)<\/time>/g)].map((m) => m[1]);
    expect(heads).toEqual([
      "Monday 7 December 2026",
      "Tuesday 8 December 2026",
      "Wednesday 9 December 2026",
      "Thursday 10 December 2026",
    ]);
  });

  it("every grid entry is in the list, and the other way round", () => {
    const names = (s: string) =>
      new Set([...s.matchAll(/(Ana Reyes|Jordan Lee|Ann|Bea|Cy|Dee)/g)].map((m) => m[1]));
    const grid = html(
      createElement(DayDetail, {
        view: { ...view, selectedDay: view.days.find((d) => d.date === "2026-12-10")! },
      }),
    );
    expect(names(grid)).toEqual(new Set(["Ann", "Bea", "Cy", "Dee"]));
    expect(names(out)).toEqual(new Set(["Ana Reyes", "Jordan Lee", "Ann", "Bea", "Cy", "Dee"]));
  });

  it("an empty month is an empty state, not a blank page", async () => {
    const empty = await loadCalendar(
      { userId: USER_IDS.ben, role: "manager" },
      { month: "2027-03" },
      {
        now: NOW,
        store: {
          get: async () => ({
            people: 3,
            members: [],
            entries: [],
            truncated: false,
            holidays: [],
          }),
        },
      },
    );
    expect(html(createElement(MonthList, { view: empty }))).toContain("No leave this month");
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
  it("Previous / Next / Today carry the month in their names, and keep view, person and layout", async () => {
    const v = await viewOf({}, { person: USER_IDS.ana, layout: "grid" });
    const out = html(createElement(CalendarNav, { view: v }));
    expect(out).toContain('Previous<span class="sr-only"> month, November 2026</span>');
    expect(out).toContain('Next<span class="sr-only"> month, January 2027</span>');
    expect(out).toContain(`person=${USER_IDS.ana}`);
    expect(out).toContain("layout=grid");
    expect(out).toMatch(/aria-current="page"[^>]*>Month grid</);
  });

  it("Today appears only away from the current Philippine month", async () => {
    expect(html(createElement(CalendarNav, { view }))).not.toContain(">Today<");
    const away = await viewOf({}, { month: "2027-03" });
    expect(html(createElement(CalendarNav, { view: away }))).toContain("month=2026-12");
  });

  it("switching view drops the person (they belong to one view only)", () => {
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
    const out = [MonthGrid, MonthList, DayDetail]
      .map((c) => html(createElement(c, { view: v })))
      .join("");
    expect(out).not.toMatch(/reason|decision|balance|@leavetrack\.test|SECRET/i);
  });
});
