import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { mockDb, resetMockDb } from "@/lib/data/mock/store";
import { monthEnd, monthStart } from "@/lib/leave-calendar/dates";
import type { CalendarRaw, CalendarScope } from "@/lib/leave-calendar/types";
import { future } from "../support/dates";
import { closeAfterEachTest, createTestDb } from "../db/helpers";
import {
  addDays,
  type Backend,
  ben,
  carla,
  diego,
  firstMonday,
  jordan,
  lastFriday,
  lena,
  type Made,
  makeLeave,
  maya,
  memoryBackend,
  postgresBackend,
  priya,
  sam,
  ana,
  Sick,
  Vacation,
} from "./support";

/**
 * TASK-049 (US-22) on BOTH stores with one scenario:
 *  AC1 — each role sees exactly its scope (own / direct reports / organisation), with out-of-scope
 *        people present; an unentitled scope, or an inactive actor, gets nothing; `?person=` only
 *        narrows and never reveals anyone outside the scope.
 *  Only pending and approved leave; rejected, cancelled and deleted requests never appear; the
 *  month overlap is exact at both ends; the 500-entry cap is reported as `truncated`.
 * Leave is created through the real submit → decide → cancel paths.
 */
const track = closeAfterEachTest();
afterEach(() => resetMockDb());

type Scenario = { month: string; made: Record<string, Made> };

async function postgres(): Promise<Backend> {
  const made = await createTestDb();
  track(made.db);
  return postgresBackend(made.sql);
}
async function memory(): Promise<Backend> {
  resetMockDb();
  return memoryBackend();
}

/** A month of leave across the org — some live, some not, some in other people's teams. */
async function scenario(b: Backend): Promise<Scenario> {
  const month = future("2027-03-01").slice(0, 7);
  const m = firstMonday(month);
  const d = (n: number) => addDays(m, n);
  const made: Record<string, Made> = {
    A: await makeLeave(b, ana, Vacation, d(0), d(1), { approveBy: ben }), // 2 days, approved
    B: await makeLeave(b, jordan, Sick, d(2), d(2)), // pending
    C: await makeLeave(b, priya, Vacation, d(7), d(7), { approveBy: ben, thenCancel: true }),
    D: await makeLeave(b, sam, Vacation, d(0), d(0), { approveBy: maya }), // Maya's team
    E: await makeLeave(b, ben, Vacation, d(14), d(14), { approveBy: carla }), // a manager
    F: await makeLeave(b, ana, Vacation, d(21), d(21), { rejectBy: ben }),
    G: await makeLeave(b, jordan, Vacation, d(14), d(14)), // pending, then soft-deleted
    H: await makeLeave(b, lena, Sick, d(7), d(7)), // Maya's team, pending
  };
  await b.softDelete(made.G!.id);
  return { month, made };
}

const LIVE = ["A", "B", "D", "E", "H"]; // pending or approved, not deleted
const NOT_LIVE = ["C", "F", "G"]; // cancelled, rejected, deleted

const ids = (raw: CalendarRaw) => raw.entries.map((e) => e.requestId).sort();
const idsOf = (s: Scenario, keys: string[]) => keys.map((k) => s.made[k]!.id).sort();
const usersOf = (s: Scenario, users: string[]) =>
  LIVE.filter((k) => users.includes(s.made[k]!.userId));

describe.each<[string, () => Promise<Backend>]>([
  ["postgres", postgres],
  ["memory", memory],
])("%s store — leave calendar (TASK-049)", (_name, make) => {
  let b: Backend;
  let s: Scenario;
  const get = (actorId: string, scope: CalendarScope, personId?: string, limit?: number) =>
    b.calendar.get({ actorId, scope, month: s.month, personId, limit });

  beforeEach(async () => {
    b = await make();
    s = await scenario(b);
  });

  describe("AC1 — each role sees exactly its scope", () => {
    it("an employee sees only their own leave", async () => {
      const raw = await get(ana, "me");
      expect(raw.people).toBe(1);
      expect(ids(raw)).toEqual(idsOf(s, usersOf(s, [ana])));
    });

    it("a manager's team is exactly their direct reports — not Maya's team, not themselves", async () => {
      const raw = await get(ben, "team");
      expect(raw.people).toBe(3); // Ana, Jordan, Priya
      expect(ids(raw)).toEqual(idsOf(s, usersOf(s, [ana, jordan, priya])));
      const mine = await get(ben, "me");
      expect(ids(mine)).toEqual(idsOf(s, usersOf(s, [ben])));
    });

    it("an HR Admin sees the organisation; their 'team' is their direct reports", async () => {
      const org = await get(carla, "org");
      expect(org.people).toBe(mockDb.users.length);
      expect(ids(org)).toEqual(idsOf(s, LIVE));
      const team = await get(carla, "team"); // Ben and Maya report to Carla
      expect(team.people).toBe(2);
      expect(ids(team)).toEqual(idsOf(s, usersOf(s, [ben, maya])));
    });

    it("a scope the actor isn't entitled to returns nothing at all", async () => {
      const empty: CalendarRaw = {
        people: 0,
        members: [],
        entries: [],
        truncated: false,
        holidays: [],
      };
      for (const [who, scope] of [
        [ana, "team"], // an employee has no team
        [ana, "org"],
        [ben, "org"], // a manager is not the organisation
        [sam, "org"],
      ] as const) {
        expect(await get(who, scope), `${who} ${scope}`).toEqual(empty);
      }
    });

    it("an inactive actor sees nothing", async () => {
      await b.setActive(lena, false); // Maya's report, no reports of their own
      expect((await get(lena, "me")).people).toBe(0);
      expect((await get(lena, "me")).entries).toEqual([]);
    });

    it("a deactivated colleague's leave stays in the team's calendar (history)", async () => {
      await b.setActive(jordan, false);
      const raw = await get(ben, "team");
      expect(ids(raw)).toContain(s.made.B!.id);
    });
  });

  describe("?person= only narrows inside the scope", () => {
    it("narrows to one person; the member list stays whole", async () => {
      const raw = await get(ben, "team", jordan);
      expect(raw.people).toBe(1);
      expect(raw.members).toHaveLength(3);
      expect(ids(raw)).toEqual(idsOf(s, usersOf(s, [jordan])));
    });

    it("HR can pick anyone in the organisation", async () => {
      const raw = await get(carla, "org", sam);
      expect(raw.people).toBe(1);
      expect(ids(raw)).toEqual(idsOf(s, usersOf(s, [sam])));
    });

    it("someone outside the scope is ignored — never revealed", async () => {
      const plain = await get(ben, "team");
      const probing = await get(ben, "team", sam); // Sam reports to Maya, not Ben
      expect(probing).toEqual(plain);
      expect(probing.entries.some((e) => e.userId === sam)).toBe(false);
      const mine = await get(ana, "me", jordan); // an employee can't pick a colleague
      expect(mine.people).toBe(1);
      expect(mine.entries.every((e) => e.userId === ana)).toBe(true);
      expect((await get(ana, "org", ben)).entries).toEqual([]); // unentitled stays empty
    });
  });

  describe("statuses", () => {
    it("only pending and approved appear; rejected, cancelled and deleted never do", async () => {
      const org = await get(carla, "org");
      expect(org.entries.map((e) => e.status).sort()).toEqual(
        LIVE.map((k) => (k === "A" || k === "D" || k === "E" ? "approved" : "pending")).sort(),
      );
      for (const k of NOT_LIVE) expect(ids(org)).not.toContain(s.made[k]!.id);
    });

    it("an entry carries exactly the calendar's fields — the stored day count, no private data", async () => {
      const org = await get(carla, "org");
      const a = org.entries.find((e) => e.requestId === s.made.A!.id)!;
      expect(Object.keys(a).sort()).toEqual(
        [
          "chargedDates",
          "days",
          "endDate",
          "leaveType",
          "requestId",
          "startDate",
          "status",
          "userId",
          "userName",
        ].sort(),
      );
      expect(a).toMatchObject({ userName: "Ana Reyes", leaveType: "Vacation", days: 2 });
    });
  });

  describe("month overlap is exact at both ends", () => {
    it("leave touching the first or last day of the month is in; leave wholly outside is out", async () => {
      const m = firstMonday(s.month);
      const last = lastFriday(s.month);
      const next = addDays(last, 3); // the Monday after the last Friday
      // In: Jordan's week ends ON the month's first Monday; Priya's starts on its last Friday.
      const into = await makeLeave(b, jordan, Vacation, addDays(m, -3), m);
      const outOf = await makeLeave(b, priya, Vacation, last, next);
      // Out: Lena's leave ends the day before the month; Diego's starts the day after it.
      const before = await makeLeave(
        b,
        lena,
        Vacation,
        addDays(m, -17),
        addDays(monthStart(s.month), -1),
      );
      const after = await makeLeave(
        b,
        diego,
        Vacation,
        addDays(monthEnd(s.month), 1),
        addDays(monthEnd(s.month), 5),
      );
      const org = await get(carla, "org");
      expect(ids(org)).toContain(into.id);
      expect(ids(org)).toContain(outOf.id);
      expect(ids(org)).not.toContain(before.id);
      expect(ids(org)).not.toContain(after.id);
    });

    it("a month with no leave is empty, not an error", async () => {
      const raw = await b.calendar.get({ actorId: carla, scope: "org", month: "2031-07" });
      expect(raw.entries).toEqual([]);
      expect(raw.truncated).toBe(false);
      expect(raw.people).toBe(mockDb.users.length);
    });
  });

  describe("members and truncation", () => {
    it("lists the people in scope by name, sorted", async () => {
      expect((await get(ben, "team")).members.map((m) => m.name)).toEqual([
        "Ana Reyes",
        "Jordan Lee",
        "Priya Nair",
      ]);
      expect((await get(ana, "me")).members.map((m) => m.name)).toEqual(["Ana Reyes"]);
    });

    it("more entries than the limit: the first by start date, and `truncated` says so", async () => {
      const all = await get(carla, "org", undefined, 500);
      expect(all.truncated).toBe(false);
      expect(all.entries.length).toBeGreaterThan(2);
      const few = await get(carla, "org", undefined, 2);
      expect(few.truncated).toBe(true);
      expect(few.entries).toHaveLength(2);
      expect(few.entries.map((e) => e.requestId)).toEqual(
        all.entries.slice(0, 2).map((e) => e.requestId),
      );
      // exactly the limit is not truncation
      const exact = await get(carla, "org", undefined, all.entries.length);
      expect(exact.truncated).toBe(false);
    });
  });

  it("a malformed month is refused before any query runs", async () => {
    for (const bad of ["2027-13", "2027-3", "March", "", "2027-03-01"]) {
      await expect(b.calendar.get({ actorId: carla, scope: "org", month: bad })).rejects.toThrow(
        RangeError,
      );
    }
  });
});
