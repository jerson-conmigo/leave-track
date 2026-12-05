import { describe, expect, it, vi } from "vitest";
import { addMonths, mondayIndex, monthDates, monthEnd } from "@/lib/leave-calendar/dates";
import { loadCalendar } from "@/lib/leave-calendar/service";
import type { CalendarStore } from "@/lib/leave-calendar/store";
import type { CalendarEntry, CalendarRaw } from "@/lib/leave-calendar/types";
import { parseCalendarParams } from "@/lib/leave-calendar/validation";
import { USER_IDS } from "@/lib/data/mock/fixtures";

/**
 * TASK-049 — the service turns the store's entries into Monday-first weeks and per-day lists. The
 * scope comes from the ROLE; the month, "today" and the Today link are Philippine dates; entries
 * sit on the dates the leave CHARGED; weekends and holidays are labelled; params never widen.
 */
const NOW = new Date("2026-12-02T10:00:00Z"); // 6 PM on Wed 2 Dec 2026 in Manila
const ANA = { id: USER_IDS.ana, name: "Ana Reyes" };
const JORDAN = { id: USER_IDS.jordan, name: "Jordan Lee" };

const entry = (over: Partial<CalendarEntry> & Pick<CalendarEntry, "requestId">): CalendarEntry => ({
  userId: ANA.id,
  userName: ANA.name,
  leaveType: "Vacation",
  status: "approved",
  startDate: "2026-12-07",
  endDate: "2026-12-08",
  days: 2,
  chargedDates: ["2026-12-07", "2026-12-08"],
  ...over,
});

function fakeStore(raw: Partial<CalendarRaw> = {}) {
  const get = vi.fn<CalendarStore["get"]>(async () => ({
    people: 2,
    members: [ANA, JORDAN],
    entries: [],
    truncated: false,
    holidays: [],
    ...raw,
  }));
  return { store: { get } as CalendarStore, get };
}
const run = (
  role: "employee" | "manager" | "hr_admin",
  params: Record<string, unknown> = {},
  raw: Partial<CalendarRaw> = {},
  now = NOW,
) => {
  const s = fakeStore(raw);
  return loadCalendar({ userId: USER_IDS.ben, role }, params, { store: s.store, now }).then(
    (view) => ({ view, get: s.get }),
  );
};

describe("which view each role gets (shared lib/scope rule)", () => {
  it.each([
    ["employee", undefined, "me"],
    ["employee", "team", "me"],
    ["employee", "org", "me"],
    ["manager", undefined, "team"],
    ["manager", "me", "me"],
    ["manager", "org", "team"],
    ["hr_admin", undefined, "org"],
    ["hr_admin", "me", "me"],
    ["hr_admin", "team", "org"],
    ["manager", "bogus", "team"],
  ] as const)("%s asking for %s → %s", async (role, view, scope) => {
    const { view: v, get } = await run(role, { view });
    expect(v.scope).toBe(scope);
    expect(get).toHaveBeenCalledWith(
      expect.objectContaining({ actorId: USER_IDS.ben, scope, personId: null }),
    );
  });

  it("never takes a person id from anything but ?person= (and that only narrows)", async () => {
    const { get } = await run("employee", { userId: USER_IDS.carla, actorId: "x", view: "me" });
    expect(get.mock.calls[0]![0]).toMatchObject({ actorId: USER_IDS.ben, personId: null });
    const { view, get: g2 } = await run("manager", { person: ANA.id });
    expect(g2.mock.calls[0]![0]).toMatchObject({ personId: ANA.id });
    expect(view.person).toEqual(ANA);
    const out = await run("manager", { person: USER_IDS.sam }); // not in the store's member list
    expect(out.view.person).toBeNull();
  });
});

describe("params", () => {
  it("drops anything unusable and takes the first of repeated values", () => {
    expect(parseCalendarParams({ month: ["2026-12", "2027-01"], view: ["team"] })).toEqual({
      month: "2026-12",
      view: "team",
    });
    for (const bad of ["2026-13", "2026-00", "2026-1", "1999-12", "2101-01", "December", ""]) {
      expect(parseCalendarParams({ month: bad }), bad).toEqual({});
    }
    expect(parseCalendarParams({ layout: "grid" })).toEqual({ layout: "grid" });
    expect(parseCalendarParams({ layout: "table" })).toEqual({});
    expect(parseCalendarParams({ day: "2026-12-05" })).toEqual({ day: "2026-12-05" });
    expect(parseCalendarParams({ day: "2026-12-32" })).toEqual({});
    expect(parseCalendarParams({ person: "nope" })).toEqual({});
  });
});

describe("Philippine dates drive the month and Today (D3)", () => {
  it("the default month and today follow Manila, not UTC", async () => {
    // 2026-11-30 16:00Z is 00:00 on 1 Dec in Manila
    const { view } = await run("manager", {}, {}, new Date("2026-11-30T16:00:00Z"));
    expect(view.month).toBe("2026-12");
    expect(view.today).toBe("2026-12-01");
    expect(view.todayMonth).toBe("2026-12");
    const before = await run("manager", {}, {}, new Date("2026-11-30T15:59:59Z"));
    expect(before.view.month).toBe("2026-11");
    expect(before.view.today).toBe("2026-11-30");
  });

  it("New Year in Manila arrives at 16:00 UTC on 31 December", async () => {
    const { view } = await run("manager", {}, {}, new Date("2026-12-31T16:00:00Z"));
    expect(view.month).toBe("2027-01");
    expect(view.today).toBe("2027-01-01");
    expect(view.prevMonth).toBe("2026-12");
    expect(view.nextMonth).toBe("2027-02");
  });

  it("the Today highlight sits on the Philippine date", async () => {
    const { view } = await run(
      "manager",
      { month: "2026-12" },
      {},
      new Date("2026-12-02T16:00:00Z"),
    );
    expect(view.days.filter((d) => d.isToday).map((d) => d.date)).toEqual(["2026-12-03"]);
    const other = await run("manager", { month: "2027-01" }, {}, NOW);
    expect(other.view.days.some((d) => d.isToday)).toBe(false);
  });

  it("an explicit ?month= wins; Previous and Next cross year ends and leap Februaries", async () => {
    expect((await run("manager", { month: "2026-01" })).view.prevMonth).toBe("2025-12");
    expect((await run("manager", { month: "2026-12" })).view.nextMonth).toBe("2027-01");
    expect(addMonths("2028-01", 1)).toBe("2028-02");
    expect(monthEnd("2028-02")).toBe("2028-02-29");
    expect(monthEnd("2027-02")).toBe("2027-02-28");
    expect(monthEnd("2026-04")).toBe("2026-04-30");
  });
});

describe("Monday-first weeks (D3)", () => {
  it.each([
    ["2026-12", 5, 1], // Tue 1 Dec: one blank before it
    ["2027-01", 5, 4], // Fri 1 Jan
    ["2027-02", 4, 0], // Mon 1 Feb, 28 days: exactly four weeks
    ["2028-02", 5, 1], // leap year, Tue 1 Feb, 29 days
    ["2027-05", 6, 5], // Sat 1 May: six weeks
  ])("%s has %i weeks and %i leading blanks", async (month, weeks, blanks) => {
    const { view } = await run("manager", { month });
    expect(view.weeks).toHaveLength(weeks);
    expect(view.weeks.every((w) => w.length === 7)).toBe(true);
    expect(view.weeks[0]!.findIndex((c) => c !== null)).toBe(blanks);
    expect(view.days).toHaveLength(monthDates(month).length);
    // the number of real cells equals the days of the month, in order
    expect(
      view.weeks
        .flat()
        .filter(Boolean)
        .map((c) => c!.date),
    ).toEqual(monthDates(month));
    // Monday is column 0 for every date
    for (const week of view.weeks) {
      week.forEach((c, i) => c && expect(mondayIndex(c.date)).toBe(i));
    }
  });
});

describe("days, weekends and holidays", () => {
  it("weekends are labelled; a holiday is labelled by name; a weekend wins over a holiday", async () => {
    const { view } = await run(
      "manager",
      { month: "2026-12" },
      {
        holidays: [
          { date: "2026-12-25", name: "Christmas Day", kind: "regular" },
          { date: "2026-12-26", name: "Falls on a Saturday", kind: "company" },
        ],
      },
    );
    const day = (d: string) => view.days.find((x) => x.date === d)!;
    expect(day("2026-12-02").kind).toBe("working");
    expect(day("2026-12-05").kind).toBe("weekend"); // Saturday
    expect(day("2026-12-06").kind).toBe("weekend");
    expect(day("2026-12-25")).toMatchObject({
      kind: "holiday",
      holiday: { name: "Christmas Day" },
    });
    expect(day("2026-12-26").kind).toBe("weekend"); // weekend wins…
    expect(day("2026-12-26").holiday?.name).toBe("Falls on a Saturday"); // …but the name is kept
    expect(day("2026-12-02").label).toBe("Wednesday 2 December 2026");
  });
});

describe("entries sit on the dates the leave charged", () => {
  it("only on chargedDates — not on the weekend in between", async () => {
    // Fri 4 – Mon 7 Dec: charged Friday and Monday only
    const e = entry({
      requestId: "r1",
      startDate: "2026-12-04",
      endDate: "2026-12-07",
      days: 2,
      chargedDates: ["2026-12-04", "2026-12-07"],
    });
    const { view } = await run("manager", { month: "2026-12" }, { entries: [e] });
    const has = (d: string) => view.days.find((x) => x.date === d)!.entries.length;
    expect(has("2026-12-04")).toBe(1);
    expect(has("2026-12-05")).toBe(0);
    expect(has("2026-12-06")).toBe(0);
    expect(has("2026-12-07")).toBe(1);
  });

  it("an entry shows the stored days of the WHOLE request, not the dates in this month", async () => {
    const e = entry({
      requestId: "r1",
      startDate: "2026-12-30",
      endDate: "2027-01-05",
      days: 5,
      chargedDates: ["2026-12-30", "2026-12-31"],
    });
    const { view } = await run("manager", { month: "2026-12" }, { entries: [e] });
    expect(view.days.find((d) => d.date === "2026-12-31")!.entries[0]).toMatchObject({
      days: 5,
      startDate: "2026-12-30",
      endDate: "2027-01-05",
    });
  });

  it("approved first, then pending, then by name", async () => {
    const entries = [
      entry({
        requestId: "p-zed",
        userName: "Zed",
        status: "pending",
        chargedDates: ["2026-12-07"],
      }),
      entry({
        requestId: "a-bob",
        userName: "Bob",
        status: "approved",
        chargedDates: ["2026-12-07"],
      }),
      entry({
        requestId: "p-amy",
        userName: "Amy",
        status: "pending",
        chargedDates: ["2026-12-07"],
      }),
      entry({
        requestId: "a-cat",
        userName: "Cat",
        status: "approved",
        chargedDates: ["2026-12-07"],
      }),
    ];
    const { view } = await run("manager", { month: "2026-12" }, { entries });
    expect(view.days.find((d) => d.date === "2026-12-07")!.entries.map((e) => e.name)).toEqual([
      "Bob",
      "Cat",
      "Amy",
      "Zed",
    ]);
  });
});

describe("selected day, layout and limits", () => {
  it("?day= selects a day inside the month; one outside, or malformed, is ignored", async () => {
    expect(
      (await run("manager", { month: "2026-12", day: "2026-12-07" })).view.selectedDay?.date,
    ).toBe("2026-12-07");
    expect(
      (await run("manager", { month: "2026-12", day: "2027-01-07" })).view.selectedDay,
    ).toBeNull();
    expect((await run("manager", { month: "2026-12", day: "soon" })).view.selectedDay).toBeNull();
  });

  it("?layout= is passed through; absent means automatic", async () => {
    expect((await run("manager", { layout: "grid" })).view.layout).toBe("grid");
    expect((await run("manager", { layout: "list" })).view.layout).toBe("list");
    expect((await run("manager")).view.layout).toBeNull();
  });

  it("the store gets the limit, and truncation is reported with the 500 default", async () => {
    const { view, get } = await run("manager", {}, { truncated: true });
    expect(get.mock.calls[0]![0]).toMatchObject({ limit: 500 });
    expect(view.truncated).toBe(true);
    expect(view.limit).toBe(500);
  });
});

describe("summaries (the text alternative)", () => {
  it("says who, how many, and the mix", async () => {
    const entries = [
      entry({ requestId: "1", status: "approved", chargedDates: ["2026-12-07"] }),
      entry({ requestId: "2", status: "pending", chargedDates: ["2026-12-07", "2026-12-08"] }),
    ];
    const { view } = await run("manager", { month: "2026-12" }, { entries });
    expect(view.summary).toBe(
      "December 2026, My team, 2 people: 2 leave requests (1 approved, 1 pending) on 2 days.",
    );
    expect(view.empty).toBe(false);
    expect(view.entryCount).toBe(2);
  });

  it("an empty month, a named person, 'your leave', and truncation", async () => {
    expect((await run("employee", { month: "2026-12" })).view.summary).toBe(
      "December 2026, your leave: no approved or pending leave.",
    );
    expect((await run("manager", { month: "2026-12", person: ANA.id })).view.summary).toBe(
      "December 2026, Ana Reyes: no approved or pending leave.",
    );
    const t = await run(
      "manager",
      { month: "2026-12" },
      { entries: [entry({ requestId: "1" })], truncated: true },
    );
    expect(t.view.summary).toContain(
      "Showing the first 500; pick a person or your team to narrow it down.",
    );
    expect((await run("manager", { month: "2026-12" })).view.empty).toBe(true);
  });
});
