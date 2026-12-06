import { afterEach, describe, expect, it } from "vitest";
import { loadCalendar } from "@/lib/leave-calendar/service";
import type { CalendarStore } from "@/lib/leave-calendar/store";
import { USER_IDS } from "@/lib/data/mock/fixtures";

/**
 * TASK-049 (D1/D3, Philippine Time) — the calendar's month, Today and day boundaries follow
 * Philippine calendar dates, and the result does not depend on the host machine's time zone.
 * Date-only leave dates are never shifted.
 */
const store: CalendarStore = {
  get: async () => ({
    people: 1,
    members: [{ id: USER_IDS.ana, name: "Ana Reyes" }],
    entries: [
      {
        requestId: "r1",
        userId: USER_IDS.ana,
        userName: "Ana Reyes",
        leaveType: "Vacation",
        status: "approved",
        startDate: "2026-12-01", // date-only: must stay 1 Dec in every zone
        endDate: "2026-12-03",
        days: 3,
        chargedDates: ["2026-12-01", "2026-12-02", "2026-12-03"],
      },
    ],
    truncated: false,
    holidays: [],
  }),
};
const load = (now: Date) =>
  loadCalendar({ userId: USER_IDS.ben, role: "manager" }, {}, { store, now });

describe("host time zone independence", () => {
  const original = process.env.TZ;
  afterEach(() => {
    if (original === undefined) delete process.env.TZ;
    else process.env.TZ = original;
  });

  const INSTANTS = [
    "2026-12-02T10:00:00Z", // mid-day
    "2026-12-02T15:59:59Z", // last second of 2 Dec in Manila
    "2026-12-02T16:00:00Z", // first second of 3 Dec in Manila
    "2026-12-31T16:00:00Z", // New Year in Manila
    "2028-02-28T16:00:00Z", // 29 Feb in a leap year
  ];

  it("the whole view is identical under every host zone", async () => {
    const baseline: string[] = [];
    process.env.TZ = "UTC";
    for (const t of INSTANTS) baseline.push(JSON.stringify(await load(new Date(t))));
    for (const tz of ["America/Los_Angeles", "Pacific/Auckland", "Asia/Manila", "Europe/London"]) {
      process.env.TZ = tz;
      for (const [i, t] of INSTANTS.entries()) {
        expect(JSON.stringify(await load(new Date(t))), `${tz} ${t}`).toBe(baseline[i]);
      }
    }
  });

  it("date-only leave dates are never shifted by the zone", async () => {
    for (const tz of ["America/Los_Angeles", "Pacific/Auckland", "Asia/Manila"]) {
      process.env.TZ = tz;
      const view = await load(new Date("2026-12-02T10:00:00Z"));
      expect(view.days.find((d) => d.date === "2026-12-01")!.entries).toHaveLength(1);
      expect(view.days.find((d) => d.date === "2026-12-03")!.entries[0]).toMatchObject({
        startDate: "2026-12-01",
        endDate: "2026-12-03",
      });
      expect(view.days.find((d) => d.date === "2026-12-04")!.entries).toHaveLength(0);
    }
  });

  it("Today follows Manila across each boundary", async () => {
    process.env.TZ = "America/Los_Angeles"; // the far side of the world
    expect((await load(new Date("2026-12-02T15:59:59Z"))).today).toBe("2026-12-02");
    expect((await load(new Date("2026-12-02T16:00:00Z"))).today).toBe("2026-12-03");
    expect((await load(new Date("2026-12-31T16:00:00Z"))).month).toBe("2027-01");
    expect((await load(new Date("2028-02-28T16:00:00Z"))).today).toBe("2028-02-29");
  });
});
