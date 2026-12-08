import type { PGlite } from "@electric-sql/pglite";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { earliestRecoveryStart } from "@/lib/resolutions/validation";
import { currentPeriod } from "@/lib/accrual/periods";
import { LEAVE_TYPE_IDS, USER_IDS } from "@/lib/data/mock/fixtures";
import { resetMockDb } from "@/lib/data/mock/store";
import { cancelLeaveRequest } from "@/lib/leave-requests/cancel";
import { memorySubmitStore } from "@/lib/leave-requests/memory-store";
import { submitLeaveRequest } from "@/lib/leave-requests/submit";
import { nudgeClock } from "@/lib/notifications/nudges";
import { phtDateOf, phtMonthBounds } from "@/lib/time";
import { closeAfterEachTest, createTestDb } from "../db/helpers";

/**
 * TASK-065 (ADR-LeaveTrack-E016, ARCH D19) — the business-rule clocks are Philippine Time.
 * Between 00:00 and 08:00 PHT (16:00–24:00 UTC the day before) the UTC date was one day behind;
 * every rule below is pinned at the 15:59:59Z / 16:00:00Z boundary (23:59:59 PHT / 00:00 PHT) and
 * at month and year ends. SQL (`public.pht_date`) and TypeScript (`phtDateOf`) must agree.
 */
const BEFORE = "T15:59:59.000Z"; // 23:59:59 PHT — still the same Manila day
const AFTER = "T16:00:00.000Z"; // 00:00:00 PHT — the next Manila day

describe("rule 1 — past-start validation (service clock)", () => {
  beforeEach(() => resetMockDb());
  const reached = new Error("past-start check passed");
  const store = { ...memorySubmitStore, hasOverlap: vi.fn().mockRejectedValue(reached) };
  const notifier = { leaveRequestSubmitted: vi.fn(), leaveRequestDecided: vi.fn() };
  const submitAt = (iso: string) =>
    submitLeaveRequest(
      { userId: USER_IDS.ana },
      {
        leaveTypeId: LEAVE_TYPE_IDS.Vacation, // no back-dating allowance
        startDate: "2026-12-08",
        endDate: "2026-12-08",
        reason: "Boundary check",
      },
      { store: store as never, notifier, now: new Date(iso) },
    );

  it("a start date that is still today in Manila is accepted at 23:59:59 PHT", async () => {
    await expect(submitAt(`2026-12-08${BEFORE}`)).rejects.toBe(reached);
  });
  it("…and refused from 00:00 PHT, although the UTC date is still 8 Dec", async () => {
    await expect(submitAt(`2026-12-08${AFTER}`)).rejects.toMatchObject({
      code: "VALIDATION_ERROR",
      message: "Start date can't be in the past.",
    });
  });
});

describe("rule 2 — cancel before start (service clock)", () => {
  const today = async (iso: string) => {
    const cancelWithAudit = vi.fn().mockResolvedValue({ ok: false, reason: "not_found" });
    await cancelLeaveRequest({ userId: USER_IDS.ana }, crypto.randomUUID(), {
      store: { cancelWithAudit },
      now: new Date(iso),
    } as never).catch(() => undefined);
    return cancelWithAudit.mock.calls[0]![0].today;
  };
  it("'today' flips to the next Manila day at 16:00:00Z, month and year ends included", async () => {
    expect(await today(`2026-12-08${BEFORE}`)).toBe("2026-12-08");
    expect(await today(`2026-12-08${AFTER}`)).toBe("2026-12-09");
    expect(await today(`2026-12-31${BEFORE}`)).toBe("2026-12-31");
    expect(await today(`2026-12-31${AFTER}`)).toBe("2027-01-01");
  });
});

describe("rules 3 and 5 — accrual month and nudges move together", () => {
  it.each([
    [`2026-11-30${BEFORE}`, "2026-11-01"],
    [`2026-11-30${AFTER}`, "2026-12-01"],
    [`2026-12-31${BEFORE}`, "2026-12-01"],
    [`2026-12-31${AFTER}`, "2027-01-01"],
    [`2028-02-29${AFTER}`, "2028-03-01"], // leap day
  ])("%s → period %s (accrual and nudges agree)", (iso, period) => {
    expect(currentPeriod(new Date(iso))).toBe(period);
    expect(nudgeClock(new Date(iso)).period).toBe(period);
  });

  it("nudgeClock: the PHT day and day of month", () => {
    expect(nudgeClock(new Date(`2026-12-01${BEFORE}`))).toEqual({
      day: "2026-12-01",
      period: "2026-12-01",
      dayOfMonth: 1,
    });
    expect(nudgeClock(new Date(`2026-12-01${AFTER}`))).toMatchObject({
      day: "2026-12-02",
      dayOfMonth: 2,
    });
  });

  it("the earliest recovery start follows the same Manila month (3b)", () => {
    expect(earliestRecoveryStart(new Date(`2026-12-31${BEFORE}`))).toBe("2027-01-01");
    expect(earliestRecoveryStart(new Date(`2026-12-31${AFTER}`))).toBe("2027-02-01");
    expect(earliestRecoveryStart(new Date(`2026-11-30${AFTER}`))).toBe("2027-01-01");
  });
});

describe("rule 4 — month stats window", () => {
  it("is [first instant of the PHT month, first instant of the next)", () => {
    expect(phtMonthBounds(new Date(`2026-11-30${AFTER}`))).toEqual([
      "2026-11-30T16:00:00.000Z",
      "2026-12-31T16:00:00.000Z",
    ]);
  });
});

describe("SQL parity — public.pht_date, the triggers' clock", () => {
  const track = closeAfterEachTest();
  let db: PGlite;
  beforeEach(async () => {
    db = track((await createTestDb()).db);
  });

  const INSTANTS = [
    "2026-12-08T15:59:59Z",
    "2026-12-08T16:00:00Z",
    "2026-12-31T15:59:59Z",
    "2026-12-31T16:00:00Z",
    "2027-01-01T00:00:00Z",
    "2028-02-28T16:00:00Z", // 29 Feb, a leap day, in Manila
    "2028-02-29T16:00:00Z",
    "2027-06-15T23:30:00Z",
  ];

  it("returns exactly what lib/time.ts phtDateOf returns, whatever the session time zone", async () => {
    await db.query(`set time zone 'Pacific/Auckland'`);
    for (const iso of INSTANTS) {
      const { rows } = await db.query<{ d: string }>(
        `select public.pht_date($1::timestamptz)::text d`,
        [iso],
      );
      expect(rows[0]!.d, iso).toBe(phtDateOf(iso));
    }
  });

  it("rule 6 — the Analytics cutoff expression is the first instant of the next Manila month", async () => {
    const cutoff = async (y: number, m: number) =>
      (
        await db.query<{ c: string }>(
          `select to_char(((make_date($1::int, $2::int, 1) + interval '1 month')::timestamp - interval '8 hours')
                          at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"') c`,
          [y, m],
        )
      ).rows[0]!.c;
    expect(await cutoff(2026, 12)).toBe("2026-12-31T16:00:00Z");
    expect(await cutoff(2028, 2)).toBe("2028-02-29T16:00:00Z"); // leap February ends 29 Feb PHT
    // …and the year of a ledger row follows the Manila date, so 16:00Z on 31 Dec is next year.
    const year = async (iso: string) =>
      (
        await db.query<{ y: number }>(
          `select extract(year from public.pht_date($1::timestamptz))::int y`,
          [iso],
        )
      ).rows[0]!.y;
    expect(await year("2026-12-31T15:59:59Z")).toBe(2026);
    expect(await year("2026-12-31T16:00:00Z")).toBe(2027);
  });

  it("the backdate trigger's 'today' is the Manila date: yesterday is refused", async () => {
    const insert = (offsetDays: number) =>
      db.query(
        `insert into leave_requests (user_id, leave_type_id, start_date, end_date, reason, days, day_count_rule)
         select $1, $2, public.pht_date(now()) + $3::int, public.pht_date(now()) + $3::int, 'Boundary', 1, 'calendar'`,
        [USER_IDS.diego, LEAVE_TYPE_IDS.Vacation, offsetDays],
      );
    await expect(insert(-1)).rejects.toMatchObject({
      constraint: "leave_requests_backdate_window",
    });
    // Today in Manila passes the window; any other refusal (a seeded overlap) is a different rule.
    await insert(0).catch((e: { constraint?: string }) =>
      expect(e.constraint).not.toBe("leave_requests_backdate_window"),
    );
  });

  it("the holiday trigger's 'today' is the Manila date: today's holiday can't be removed, tomorrow's can", async () => {
    await db.query(
      `insert into holidays (holiday_date, name, kind)
       values (public.pht_date(now()), 'PHT today', 'company'),
              (public.pht_date(now()) + 1, 'PHT tomorrow', 'company')`,
    );
    const remove = (name: string) =>
      db.query(`update holidays set removed_at = now(), removed_by = $1 where name = $2`, [
        USER_IDS.carla,
        name,
      ]);
    await expect(remove("PHT today")).rejects.toMatchObject({
      constraint: "holidays_remove_future_only",
    });
    await remove("PHT tomorrow");
  });
});
