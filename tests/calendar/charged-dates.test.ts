import type { PGlite } from "@electric-sql/pglite";
import { describe, expect, it, vi } from "vitest";
import { leaveChargedDates, leaveChargesDate } from "@/lib/calendar/charged-dates";
import { LEAVE_TYPE_IDS, USER_IDS } from "@/lib/data/mock/fixtures";
import { createPostgresHolidayStore } from "@/lib/holidays/postgres-store";
import { addHoliday } from "@/lib/holidays/service";
import { createPostgresSubmitStore } from "@/lib/leave-requests/postgres-store";
import { submitLeaveRequest } from "@/lib/leave-requests/submit";
import { closeAfterEachTest, createTestDb } from "../db/helpers";
import { future } from "../support/dates";

/**
 * TASK-060 — the "charged dates" of a leave request (PRD R-12): what its stored `days` counted.
 * The TypeScript rule, its parity with public.leave_charges_date, and the invariant
 * "charged dates = stored days" over real data.
 */
const leave = (over: Partial<Parameters<typeof leaveChargesDate>[0]> = {}) => ({
  startDate: "2027-03-08", // Monday
  endDate: "2027-03-14", // Sunday
  dayCountRule: "business" as const,
  createdAt: "2027-02-01T09:00:00.000Z",
  ...over,
});
const holiday = (date: string, createdAt: string, removedAt: string | null = null) => ({
  date,
  createdAt,
  removedAt,
});

describe("leaveChargesDate — the rule", () => {
  it("business rule: weekdays in range are charged; weekends never; outside the range never", () => {
    expect(leaveChargedDates(leave(), [])).toEqual([
      "2027-03-08",
      "2027-03-09",
      "2027-03-10",
      "2027-03-11",
      "2027-03-12",
    ]);
    expect(leaveChargesDate(leave(), "2027-03-13", [])).toBe(false); // Saturday
    expect(leaveChargesDate(leave(), "2027-03-15", [])).toBe(false); // after the range
  });

  it("a holiday live when the leave was submitted is not charged; one added later is", () => {
    const before = holiday("2027-03-10", "2027-01-15T00:00:00.000Z");
    const later = holiday("2027-03-10", "2027-02-20T00:00:00.000Z");
    expect(leaveChargesDate(leave(), "2027-03-10", [before])).toBe(false);
    expect(leaveChargesDate(leave(), "2027-03-10", [later])).toBe(true);
  });

  it("a holiday removed before the leave was submitted doesn't count; removed after, it still does", () => {
    const removedBefore = holiday(
      "2027-03-10",
      "2027-01-01T00:00:00.000Z",
      "2027-01-20T00:00:00.000Z",
    );
    const removedAfter = holiday(
      "2027-03-10",
      "2027-01-01T00:00:00.000Z",
      "2027-02-20T00:00:00.000Z",
    );
    expect(leaveChargesDate(leave(), "2027-03-10", [removedBefore])).toBe(true);
    expect(leaveChargesDate(leave(), "2027-03-10", [removedAfter])).toBe(false);
  });

  it("calendar rule (before TASK-038): every date in the range, weekends and holidays included", () => {
    const l = leave({ dayCountRule: "calendar" });
    expect(leaveChargedDates(l, [holiday("2027-03-10", "2027-01-01T00:00:00.000Z")])).toHaveLength(
      7,
    );
  });
});

describe("postgres — parity with public.leave_charges_date, and charged dates = stored days", () => {
  const track = closeAfterEachTest();

  it("TypeScript and SQL agree on every date of every leave request, and the counts match `days`", async () => {
    const { db, sql } = await createTestDb();
    track(db as PGlite);
    // A business-rule leave, then a holiday ADDED LATER inside it (charged), then one more leave
    // submitted after that holiday exists (not charged).
    const notifier = {
      leaveRequestSubmitted: vi.fn().mockResolvedValue(undefined),
      leaveRequestDecided: vi.fn().mockResolvedValue(undefined),
    };
    const submit = (userId: string, start: string, end: string) =>
      submitLeaveRequest(
        { userId },
        { leaveTypeId: LEAVE_TYPE_IDS.Vacation, startDate: start, endDate: end, reason: "Trip" },
        { store: createPostgresSubmitStore(sql), notifier },
      );
    const mon = future("2027-03-08");
    const fri = future("2027-03-12");
    const wed = future("2027-03-10");
    await submit(USER_IDS.ana, mon, fri);
    await addHoliday(
      { userId: USER_IDS.carla, role: "hr_admin" },
      { date: wed, name: "Added later", kind: "regular" },
      { store: createPostgresHolidayStore(sql) },
    );
    await submit(USER_IDS.maya, mon, fri);

    const leaves = (
      await db.query<{
        id: string;
        start_date: string;
        end_date: string;
        day_count_rule: "calendar" | "business";
        created_at: Date;
        days: number;
      }>(
        `select id, start_date::text, end_date::text, day_count_rule, created_at, days
           from leave_requests`,
      )
    ).rows;
    const holidays = (
      await db.query<{ d: string; c: Date; r: Date | null }>(
        `select holiday_date::text d, created_at c, removed_at r from holidays`,
      )
    ).rows.map((h) => ({
      date: h.d,
      createdAt: h.c.toISOString(),
      removedAt: h.r ? h.r.toISOString() : null,
    }));
    expect(leaves.length).toBeGreaterThan(10);

    for (const l of leaves) {
      const ts = leaveChargedDates(
        {
          startDate: l.start_date,
          endDate: l.end_date,
          dayCountRule: l.day_count_rule,
          createdAt: l.created_at.toISOString(),
        },
        holidays,
      );
      const sqlDates = (
        await db.query<{ d: string }>(
          `select d::date::text d
             from leave_requests lr, generate_series(lr.start_date, lr.end_date, interval '1 day') d
            where lr.id = $1 and public.leave_charges_date(lr, d::date)
            order by d`,
          [l.id],
        )
      ).rows.map((r) => r.d);
      expect(sqlDates, l.id).toEqual(ts);
      expect(ts.length, `charged dates = stored days for ${l.id}`).toBe(l.days);
    }
  });
});
