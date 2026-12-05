import { describe, expect, it, vi } from "vitest";
import { loadAnalytics, SCOPES_FOR_ROLE } from "@/lib/analytics/service";
import type { AnalyticsStore } from "@/lib/analytics/store";
import type { AnalyticsRaw } from "@/lib/analytics/types";
import { parseAnalyticsParams } from "@/lib/analytics/validation";
import { LEAVE_TYPE_IDS, USER_IDS } from "@/lib/data/mock/fixtures";

/**
 * TASK-048 — the service decides the VIEW from the role (and a `?view=` the role may use), asks
 * the store as the SESSION user, and shapes exact figures into 12 months. No scope ever comes
 * from the client; a view the role can't open falls back to its default.
 */
const NOW = new Date("2026-06-15T10:00:00Z");
const VAC = { id: LEAVE_TYPE_IDS.Vacation, name: "Vacation" as const };
const SICK = { id: LEAVE_TYPE_IDS.Sick, name: "Sick" as const };
const ANA = { id: USER_IDS.ana, name: "Ana Reyes" };
const JORDAN = { id: USER_IDS.jordan, name: "Jordan Lee" };

function store(raw: Partial<AnalyticsRaw> = {}) {
  const get = vi.fn<AnalyticsStore["get"]>(async () => ({
    people: 2,
    members: [ANA, JORDAN],
    types: [SICK, VAC], // deliberately out of display order
    firstYear: 2025,
    lastYear: 2026,
    usage: [
      { userId: ANA.id, typeId: VAC.id, month: "2026-03", days: 2.5 },
      { userId: JORDAN.id, typeId: SICK.id, month: "2026-03", days: 1 },
      { userId: ANA.id, typeId: VAC.id, month: "2026-05", days: 0.1 },
    ],
    balance: [
      { typeId: VAC.id, month: "2026-01", balance: 10.1 },
      { typeId: VAC.id, month: "2026-06", balance: 8.2 },
      { typeId: SICK.id, month: "2026-06", balance: 5 },
    ],
    ...raw,
  }));
  return { store: { get } as AnalyticsStore, get };
}
const run = (role: "employee" | "manager" | "hr_admin", params: object = {}, s = store()) =>
  loadAnalytics({ userId: USER_IDS.ben, role }, params, { store: s.store, now: NOW }).then(
    (view) => ({ view, get: s.get }),
  );

describe("which view each role gets", () => {
  it.each([
    ["employee", undefined, "me"],
    ["employee", "team", "me"], // an employee has no team
    ["employee", "org", "me"],
    ["manager", undefined, "team"],
    ["manager", "me", "me"],
    ["manager", "org", "team"], // a manager is never the organisation
    ["hr_admin", undefined, "org"],
    ["hr_admin", "me", "me"],
    ["hr_admin", "team", "org"], // not offered to HR here
    ["manager", "bogus", "team"],
  ] as const)("%s asking for %s → %s", async (role, view, scope) => {
    const { view: v, get } = await run(role, { view });
    expect(v.scope).toBe(scope);
    expect(v.availableScopes).toEqual([...SCOPES_FOR_ROLE[role]]);
    // The store is asked as the SESSION user for exactly that scope.
    expect(get).toHaveBeenCalledWith({
      actorId: USER_IDS.ben,
      scope,
      year: 2026,
      personId: null,
    });
  });

  it("never takes a person id from the parameters", async () => {
    const { get } = await run("employee", { view: "me", userId: USER_IDS.carla, actorId: "x" });
    expect(get.mock.calls[0]![0]).toEqual({
      actorId: USER_IDS.ben,
      scope: "me",
      year: 2026,
      personId: null,
    });
  });
});

describe("params", () => {
  it("drops anything unusable, takes the first of repeated values", () => {
    expect(parseAnalyticsParams({ view: ["team", "org"], year: ["2025", "2026"] })).toEqual({
      view: "team",
      year: 2025,
    });
    expect(parseAnalyticsParams({ view: "everyone", year: "abc" })).toEqual({});
    expect(parseAnalyticsParams({ year: "1999" })).toEqual({});
    expect(parseAnalyticsParams({ year: "2025.5" })).toEqual({});
    expect(parseAnalyticsParams({})).toEqual({});
    expect(parseAnalyticsParams({ person: USER_IDS.ana })).toEqual({ person: USER_IDS.ana });
    expect(parseAnalyticsParams({ person: "not-a-uuid" })).toEqual({});
    expect(parseAnalyticsParams({ person: [USER_IDS.ana, USER_IDS.ben] })).toEqual({
      person: USER_IDS.ana,
    });
  });

  it("a person id is passed to the store only as a filter, and only one inside the scope counts", async () => {
    const { view, get } = await run("manager", { person: ANA.id });
    expect(get.mock.calls[0]![0]).toMatchObject({ personId: ANA.id });
    expect(view.person).toEqual(ANA);
    // a person the store did not list (outside the scope) is not shown as selected
    const out = await run("manager", { person: USER_IDS.sam });
    expect(out.view.person).toBeNull();
    expect(out.view.members).toEqual([ANA, JORDAN]);
  });

  it("an unusable year means the current year", async () => {
    const { view } = await run("manager", { year: "abc" });
    expect(view.year).toBe(2026);
  });
});

describe("the figures", () => {
  it("fills 12 months, orders types for display, rounds to cents, totals match", async () => {
    const { view } = await run("manager");
    expect(view.months).toHaveLength(12);
    expect(view.months[0]).toBe("2026-01");
    expect(view.types.map((t) => t.name)).toEqual(["Vacation", "Sick"]);
    const vac = view.usage[0]!;
    expect(vac.days).toEqual([0, 0, 2.5, 0, 0.1, 0, 0, 0, 0, 0, 0, 0]);
    expect(vac.total).toBe(2.6); // 2.5 + 0.1 without floating-point drift
    expect(view.monthTotals[2]).toBe(3.5);
    expect(view.totalDays).toBe(3.6);
  });

  it("balances: months that haven't ended yet are null, quiet past months are 0", async () => {
    const { view } = await run("manager");
    const vac = view.balance[0]!.balance;
    expect(vac.slice(0, 6)).toEqual([10.1, 0, 0, 0, 0, 8.2]);
    expect(vac.slice(6)).toEqual([null, null, null, null, null, null]); // after June 2026
    expect(view.balance[1]!.balance[5]).toBe(5);
  });

  it("years run from the first year with activity to now, and include the chosen year", async () => {
    expect((await run("manager")).view.years).toEqual([2025, 2026]);
    expect((await run("manager", { year: "2028" })).view.years).toEqual([2025, 2026, 2028]);
  });

  it("an empty scope is flagged empty, with plain summaries", async () => {
    const { view } = await run(
      "manager",
      {},
      store({
        people: 0,
        members: [],
        types: [],
        usage: [],
        balance: [],
        firstYear: null,
        lastYear: null,
      }),
    );
    expect(view.empty).toBe(true);
    expect(view.usageSummary).toBe("No leave days are recorded for 2026.");
    expect(view.balanceSummary).toBe("No balances are recorded for 2026.");
    expect(view.years).toEqual([2026]);
  });

  it("summaries say what the chart shows", async () => {
    const { view } = await run("manager");
    expect(view.usageSummary).toBe(
      "3.6 days of leave in 2026: Vacation 2.6 days, Sick 1 day. The busiest month is March with 3.5 days (Ana Reyes 2.5, Jordan Lee 1).",
    );
    expect(view.balanceSummary).toBe(
      "Balance at the end of June 2026: Vacation 8.2 days, Sick 5 days.",
    );
  });
});

describe("whose leave: names", () => {
  it("lists who took leave each month, most days first, by name (never an id)", async () => {
    const { view } = await run("manager");
    expect(view.monthPeople[2]).toEqual([
      { name: "Ana Reyes", days: 2.5 },
      { name: "Jordan Lee", days: 1 },
    ]);
    expect(view.monthPeople[4]).toEqual([{ name: "Ana Reyes", days: 0.1 }]);
    expect(view.monthPeople[0]).toEqual([]);
    expect(JSON.stringify(view.monthPeople)).not.toContain(USER_IDS.ana);
  });

  it("each person's year by leave type, most days first, totals to the cent", async () => {
    const { view } = await run("manager");
    expect(view.types.map((t) => t.name)).toEqual(["Vacation", "Sick"]);
    expect(view.byPerson).toEqual([
      { userId: ANA.id, name: "Ana Reyes", days: [2.6, 0], total: 2.6 },
      { userId: JORDAN.id, name: "Jordan Lee", days: [0, 1], total: 1 },
    ]);
    expect(view.personSummary).toBe("Most leave in 2026: Ana Reyes 2.6 days, Jordan Lee 1 day.");
  });

  it("with one person chosen, the summaries name them", async () => {
    const one = store({
      people: 1,
      usage: [{ userId: ANA.id, typeId: VAC.id, month: "2026-03", days: 2 }],
    });
    const { view } = await run("manager", { person: ANA.id }, one);
    expect(view.person).toEqual(ANA);
    expect(view.members).toEqual([ANA, JORDAN]); // the picker keeps everyone
    expect(view.usageSummary).toMatch(/^Ana Reyes: 2 days of leave in 2026/);
    expect(view.balanceSummary).toMatch(/^Ana Reyes: balance at the end of June 2026/);
  });
});
