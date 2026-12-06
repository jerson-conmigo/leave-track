import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { leaveChargedDates } from "@/lib/calendar/charged-dates";
import { isWeekend } from "@/lib/calendar/business-days";
import { resetMockDb } from "@/lib/data/mock/store";
import { addMonths, monthEnd } from "@/lib/leave-calendar/dates";
import type { CalendarEntry } from "@/lib/leave-calendar/types";
import { future } from "../support/dates";
import { closeAfterEachTest, createTestDb } from "../db/helpers";
import {
  addDays,
  ana,
  type Backend,
  carla,
  firstMonday,
  jordan,
  lena,
  makeLeave,
  memoryBackend,
  postgresBackend,
  priya,
  sam,
  Vacation,
} from "./support";

/**
 * TASK-049 (D2, PRD R-12) — leave is placed on the dates it actually CHARGED, on both stores:
 *  - current (business-rule) leave: weekdays that were not holidays WHEN IT WAS SUBMITTED;
 *  - older calendar-rule leave: every date in the range;
 *  - a holiday added later never removes a charged day (and one added before submission is never
 *    charged), reconstructed with public.leave_charges_date / leaveChargedDates;
 *  - the stored `days` stays authoritative: the charged dates across a request's whole range add
 *    up to exactly it.
 */
const track = closeAfterEachTest();
afterEach(() => resetMockDb());

async function postgres(): Promise<Backend> {
  const made = await createTestDb();
  track(made.db);
  return postgresBackend(made.sql);
}
async function memory(): Promise<Backend> {
  resetMockDb();
  return memoryBackend();
}

/** The last Monday–Friday date on or before the month's last day. */
function lastWeekday(month: string): string {
  let d = monthEnd(month);
  while (isWeekend(d)) d = addDays(d, -1);
  return d;
}

describe.each<[string, () => Promise<Backend>]>([
  ["postgres", postgres],
  ["memory", memory],
])("%s store — charged dates (TASK-049)", (_name, make) => {
  let b: Backend;
  let month: string;
  let m: string; // the month's first Monday
  const d = (n: number) => addDays(m, n);
  const entryFor = async (id: string, forMonth = month, actor = carla) =>
    (await b.calendar.get({ actorId: actor, scope: "org", month: forMonth })).entries.find(
      (e) => e.requestId === id,
    ) as CalendarEntry;

  beforeEach(async () => {
    b = await make();
    month = future("2027-03-01").slice(0, 7);
    m = firstMonday(month);
  });

  it("business-rule leave: the weekdays of the range, and nothing on the weekend", async () => {
    // Friday to Monday: two charged days (the weekend isn't counted).
    const fri = await makeLeave(b, priya, Vacation, d(4), d(7));
    expect(fri.days).toBe(2);
    expect((await entryFor(fri.id))!.chargedDates).toEqual([d(4), d(7)]);
    // A full week: five.
    const week = await makeLeave(b, ana, Vacation, d(14), d(18));
    expect(week.days).toBe(5);
    expect((await entryFor(week.id))!.chargedDates).toEqual([d(14), d(15), d(16), d(17), d(18)]);
  });

  it("a holiday ADDED LATER never removes a day the request was charged", async () => {
    const week = await makeLeave(b, ana, Vacation, d(0), d(4));
    expect(week.days).toBe(5);
    await b.addHoliday(d(2), "Declared after submission"); // Wednesday
    const entry = (await entryFor(week.id))!;
    expect(entry.chargedDates).toEqual([d(0), d(1), d(2), d(3), d(4)]); // Wednesday still charged
    expect(entry.days).toBe(5); // the stored count is unchanged and authoritative
    const raw = await b.calendar.get({ actorId: carla, scope: "org", month });
    expect(raw.holidays).toEqual([
      { date: d(2), name: "Declared after submission", kind: "company" },
    ]); // …and the day is labelled a holiday for readers
  });

  it("a holiday that EXISTED at submission is not charged (and not in `days`)", async () => {
    await b.addHoliday(d(2), "Known before");
    const week = await makeLeave(b, jordan, Vacation, d(0), d(4));
    expect(week.days).toBe(4);
    expect((await entryFor(week.id))!.chargedDates).toEqual([d(0), d(1), d(3), d(4)]);
  });

  it("older calendar-rule leave: every date of the range, weekend included", async () => {
    const id = await b.legacy({ userId: sam, typeId: Vacation, start: d(3), end: d(6) }); // Thu–Sun
    const entry = (await entryFor(id))!;
    expect(entry.chargedDates).toEqual([d(3), d(4), d(5), d(6)]);
    expect(entry.days).toBe(4);
  });

  it("a request spanning two months is split by month and reconciles with its stored days", async () => {
    const start = lastWeekday(month); // the month's last weekday …
    const end = addDays(start, 6); // … through the next month
    const across = await makeLeave(b, lena, Vacation, start, end);
    const inMonth = (await entryFor(across.id, month))!.chargedDates;
    const inNext = (await entryFor(across.id, addMonths(month, 1)))!.chargedDates;
    expect(inMonth.every((x) => x.startsWith(month))).toBe(true);
    expect(inNext.every((x) => x.startsWith(addMonths(month, 1)))).toBe(true);
    expect(inNext.length).toBeGreaterThan(0);
    expect(inMonth.length + inNext.length).toBe(across.days); // the dates add up to `days`
    expect(new Set([...inMonth, ...inNext]).size).toBe(across.days); // no date twice
  });

  it("RECONCILIATION: for every request, the charged dates equal the stored days — and the TypeScript rule", async () => {
    await b.addHoliday(d(9), "Before the batch");
    const made = [
      await makeLeave(b, ana, Vacation, d(7), d(11)), // holiday on d(9) already live
      await makeLeave(b, jordan, Vacation, d(14), d(18)),
      await makeLeave(b, priya, Vacation, d(4), d(7)),
    ];
    await b.addHoliday(d(16), "After the batch"); // must not change anyone's count
    const legacyId = await b.legacy({ userId: sam, typeId: Vacation, start: d(21), end: d(24) });
    const raw = [
      ...(await b.calendar.get({ actorId: carla, scope: "org", month })).entries,
      ...(await b.calendar.get({ actorId: carla, scope: "org", month: addMonths(month, 1) }))
        .entries,
    ];
    const charged = new Map<string, number>();
    const days = new Map<string, number>();
    for (const e of raw) {
      charged.set(e.requestId, (charged.get(e.requestId) ?? 0) + e.chargedDates.length);
      days.set(e.requestId, e.days);
    }
    for (const id of [...made.map((x) => x.id), legacyId]) {
      expect(charged.get(id), id).toBe(days.get(id));
    }
    // …and the independent TypeScript rule (the tested mirror of leave_charges_date), given each
    // request's own created_at and the holiday history, places exactly the same dates.
    const history = await b.history();
    for (const mk of made) {
      const e = await entryFor(mk.id);
      const expected = leaveChargedDates(
        {
          startDate: mk.startDate,
          endDate: mk.endDate,
          dayCountRule: "business",
          createdAt: await b.createdAt(mk.id),
        },
        history,
      ).filter((x) => x.startsWith(month));
      expect(e.chargedDates, mk.id).toEqual(expected);
    }
  });
});
