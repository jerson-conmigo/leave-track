import type { PGlite } from "@electric-sql/pglite";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cancelLeaveRequest } from "@/lib/leave-requests/cancel";
import { decideLeaveRequest } from "@/lib/leave-requests/decide";
import {
  memoryCancelStore,
  memoryDecideStore,
  memorySubmitStore,
} from "@/lib/leave-requests/memory-store";
import type { Notifier } from "@/lib/leave-requests/notifier";
import {
  createPostgresCancelStore,
  createPostgresDecideStore,
  createPostgresSubmitStore,
} from "@/lib/leave-requests/postgres-store";
import type { CancelStore, DecideStore, SubmitStore } from "@/lib/leave-requests/store";
import { submitLeaveRequest } from "@/lib/leave-requests/submit";
import { calendarDays } from "@/lib/format";
import { LEAVE_TYPE_IDS, USER_IDS } from "@/lib/data/mock/fixtures";
import { mockRepository } from "@/lib/data/mock/repository";
import { mockDb, resetMockDb } from "@/lib/data/mock/store";
import { createPostgresRepository } from "@/lib/data/postgres-repository";
import type { LeaveRepository } from "@/lib/data/repositories";
import { memoryHolidayStore } from "@/lib/holidays/memory-store";
import { createPostgresHolidayStore } from "@/lib/holidays/postgres-store";
import { addHoliday, removeHoliday } from "@/lib/holidays/service";
import type { HolidayStore } from "@/lib/holidays/store";
import {
  closeAfterEachTest,
  createTestDb,
  MIGRATION_FILES,
  MIGRATIONS,
  migratedDb,
  seedFor,
} from "../db/helpers";
import { future } from "../support/dates";

/**
 * TASK-038 Phase A (D9) — the count is computed ONCE at submission (business days) and stored;
 * every later step uses the stored value. On BOTH stores. `future()` keeps each reference date's
 * weekday, so "2027-03-01" is a Monday whatever day the suite runs.
 */
const { ana, ben, carla } = USER_IDS;
const { Vacation, Sick, Unpaid } = LEAVE_TYPE_IDS;
const ANA_YEAR_END = "20000000-0000-4000-8000-000000000001"; // seeded pending, Dec 21–31 (11 calendar)
const HR = { userId: carla, role: "hr_admin" as const };
const notifier: Notifier = {
  leaveRequestSubmitted: vi.fn().mockResolvedValue(undefined),
  leaveRequestDecided: vi.fn().mockResolvedValue(undefined),
};

type Backend = {
  submit: SubmitStore;
  decide: DecideStore;
  cancel: CancelStore;
  holidays: HolidayStore;
  repo: LeaveRepository;
  row(id: string): Promise<{ days: number; rule: string }>;
  ledger(id: string): Promise<{ source: string; delta: number }[]>;
  balance(userId: string, type: string): Promise<number>;
  notifiedDays(requestId: string): Promise<number[]>;
  /** A pre-D9 (calendar-counted) PENDING request, as the backfill leaves them — future dates. */
  insertCalendarPending(start: string, end: string): Promise<string>;
};

let db: PGlite;
const track = closeAfterEachTest(); // B30

async function postgres(): Promise<Backend> {
  const made = await createTestDb();
  db = track(made.db);
  return {
    submit: createPostgresSubmitStore(made.sql),
    decide: createPostgresDecideStore(made.sql),
    cancel: createPostgresCancelStore(made.sql),
    holidays: createPostgresHolidayStore(made.sql),
    repo: createPostgresRepository(made.sql),
    async row(id) {
      const r = (
        await db.query<{ days: number; rule: string }>(
          `select days, day_count_rule rule from leave_requests where id = $1`,
          [id],
        )
      ).rows[0]!;
      return r;
    },
    async ledger(id) {
      return (
        await db.query<{ source: string; delta: string }>(
          `select source, delta::text delta from balance_ledger where leave_request_id = $1
            order by source`,
          [id],
        )
      ).rows.map((r) => ({ source: r.source, delta: Number(r.delta) }));
    },
    async balance(userId, type) {
      return Number(
        (
          await db.query<{ b: string }>(
            `select balance::text b from leave_balances where user_id = $1 and leave_type_id = $2`,
            [userId, type],
          )
        ).rows[0]!.b,
      );
    },
    async notifiedDays(requestId) {
      return (
        await db.query<{ d: number }>(
          `select (payload->>'days')::int d from notifications where payload->>'requestId' = $1`,
          [requestId],
        )
      ).rows.map((r) => r.d);
    },
    async insertCalendarPending(start, end) {
      const r = await db.query<{ id: string }>(
        `insert into leave_requests (user_id, leave_type_id, start_date, end_date, reason, days,
                                     day_count_rule)
         values ($1, $2, $3::date, $4::date, 'Backfilled', $4::date - $3::date + 1, 'calendar')
         returning id`,
        [ana, Vacation, start, end],
      );
      return r.rows[0]!.id;
    },
  };
}

async function memory(): Promise<Backend> {
  resetMockDb();
  return {
    submit: memorySubmitStore,
    decide: memoryDecideStore,
    cancel: memoryCancelStore,
    holidays: memoryHolidayStore,
    repo: mockRepository,
    async row(id) {
      const r = mockDb.leaveRequests.find((x) => x.id === id)!;
      return { days: r.days, rule: r.dayCountRule };
    },
    async ledger(id) {
      return mockDb.balanceLedger
        .filter((e) => e.leaveRequestId === id)
        .map((e) => ({ source: e.source, delta: e.delta }))
        .sort((a, b) => a.source.localeCompare(b.source));
    },
    async balance(userId, type) {
      return mockDb.leaveBalances.find((b) => b.userId === userId && b.leaveTypeId === type)!
        .balance;
    },
    async notifiedDays(requestId) {
      return mockDb.notifications
        .filter((n) => (n.payload as { requestId?: string }).requestId === requestId)
        .map((n) => (n.payload as { days: number }).days);
    },
    async insertCalendarPending(start, end) {
      const id = crypto.randomUUID();
      mockDb.leaveRequests.push({
        id,
        userId: ana,
        leaveTypeId: Vacation,
        startDate: start,
        endDate: end,
        reason: "Backfilled",
        status: "pending",
        decidedBy: null,
        decidedAt: null,
        decisionReason: null,
        isDeleted: false,
        createdAt: new Date().toISOString(),
        days: calendarDays(start, end),
        dayCountRule: "calendar",
        unpaidDays: 0,
      });
      return id;
    },
  };
}

afterEach(() => resetMockDb());

describe.each<[string, () => Promise<Backend>]>([
  ["postgres", postgres],
  ["memory", memory],
])("%s store — business days at submission, stored thereafter", (_name, make) => {
  let b: Backend;
  beforeEach(async () => {
    b = await make();
  });
  const submit = (start: string, end: string, type: string = Vacation) =>
    submitLeaveRequest(
      { userId: ana },
      { leaveTypeId: type, startDate: start, endDate: end, reason: "Family visit" },
      { store: b.submit, notifier },
    );
  const holiday = (date: string, kind = "regular") =>
    addHoliday(HR, { date, name: "Test holiday", kind }, { store: b.holidays });
  const approve = (id: string) =>
    decideLeaveRequest(
      { userId: ben, role: "manager" },
      id,
      { decision: "approve" },
      { store: b.decide, notifier },
    );

  it("a new request stores its business days (rule 'business'); weekends excluded", async () => {
    // Mon 2027-03-01 → Sun 2027-03-14: two working weeks.
    const { request } = await submit(future("2027-03-01"), future("2027-03-14"));
    expect(request.days).toBe(10);
    expect(await b.row(request.id)).toEqual({ days: 10, rule: "business" });
    // Notifications carry the stored count.
    expect(await b.notifiedDays(request.id)).toEqual([10]);
  });

  it("regular, special non-working and company holidays are all excluded", async () => {
    await holiday(future("2027-03-02"), "regular"); // Tue
    await holiday(future("2027-03-03"), "special_non_working"); // Wed
    await holiday(future("2027-03-04"), "company"); // Thu
    const { request } = await submit(future("2027-03-01"), future("2027-03-05"));
    expect(request.days).toBe(2); // Mon + Fri
  });

  it("a weekend-only (or holiday-only) range is refused with 400; nothing is written", async () => {
    const before = (await b.repo.listMyRequests(ana)).length;
    await expect(submit(future("2027-03-06"), future("2027-03-07"))).rejects.toMatchObject({
      code: "VALIDATION_ERROR",
      message: expect.stringMatching(/no working days/),
    });
    await holiday(future("2027-03-10"));
    await expect(submit(future("2027-03-10"), future("2027-03-10"))).rejects.toMatchObject({
      status: 400,
    });
    expect((await b.repo.listMyRequests(ana)).length).toBe(before);
  });

  it("the 90-day maximum stays CALENDAR-based: 91 calendar days are refused (< 90 working days)", async () => {
    await expect(
      submit(future("2027-03-01"), future("2027-05-30"), Unpaid), // 91 calendar, 65 working
    ).rejects.toMatchObject({ status: 400 });
    const ok = await submit(future("2027-03-01"), future("2027-05-29"), Unpaid); // 90 calendar
    expect(ok.request.days).toBe(65);
  });

  it("a holiday added or removed AFTER submission never changes the stored count or the deduction", async () => {
    await cancelLeaveRequest({ userId: ana }, ANA_YEAR_END, { store: b.cancel }); // frees Ana's Vacation (TASK-084)
    const { request } = await submit(future("2027-03-01"), future("2027-03-05")); // 5
    await holiday(future("2027-03-03"));
    expect(await b.row(request.id)).toEqual({ days: 5, rule: "business" });
    const before = await b.balance(ana, Vacation);
    await approve(request.id);
    expect(await b.ledger(request.id)).toEqual([{ source: "approval", delta: -5 }]);
    expect(await b.balance(ana, Vacation)).toBe(before - 5);
    // The approvals queue and the requester's list show the stored count too.
    expect((await b.repo.listMyRequests(ana)).find((r) => r.id === request.id)!.days).toBe(5);
  });

  it("a request submitted after a holiday is added counts it out; removing it later changes nothing", async () => {
    const h = await holiday(future("2027-03-03"));
    const { request } = await submit(future("2027-03-01"), future("2027-03-05"));
    expect(request.days).toBe(4);
    await removeHoliday(HR, { id: h.holiday.id }, { store: b.holidays });
    expect((await b.row(request.id)).days).toBe(4);
    // A request submitted now over the SAME week counts that day again (another employee —
    // Ana's own dates are taken).
    const later = await submitLeaveRequest(
      { userId: USER_IDS.jordan },
      {
        leaveTypeId: Vacation,
        startDate: future("2027-03-01"),
        endDate: future("2027-03-05"),
        reason: "Trip",
      },
      { store: b.submit, notifier },
    );
    expect(later.request.days).toBe(5);
  });

  it("an EXISTING (backfilled, calendar) pending request keeps its count: approval deducts 11", async () => {
    // Seeded Dec 21–31: 11 calendar days, though it spans a weekend and sample holidays.
    expect(await b.row(ANA_YEAR_END)).toEqual({ days: 11, rule: "calendar" });
    const before = await b.balance(ana, Vacation);
    await approve(ANA_YEAR_END);
    expect(await b.ledger(ANA_YEAR_END)).toEqual([{ source: "approval", delta: -11 }]);
    expect(await b.balance(ana, Vacation)).toBe(before - 11);
  });

  it("cancelling a backfilled (calendar) request reverses exactly its stored count — always runs", async () => {
    // Mon → Sun: 7 calendar days stored, though only 5 are working days. Future dates, so the
    // cancellation is always allowed whatever day the suite runs.
    const id = await b.insertCalendarPending(future("2027-05-03"), future("2027-05-09"));
    expect(await b.row(id)).toEqual({ days: 7, rule: "calendar" });
    const before = await b.balance(ana, Vacation);
    await approve(id);
    expect(await b.balance(ana, Vacation)).toBe(before - 7);
    await cancelLeaveRequest({ userId: ana }, id, { store: b.cancel });
    expect(await b.ledger(id)).toEqual([
      { source: "approval", delta: -7 },
      { source: "cancellation", delta: 7 },
    ]);
    expect(await b.balance(ana, Vacation)).toBe(before);
  });

  it("the available balance sums the STORED counts of pending requests", async () => {
    const sick = (await b.repo.getBalances(ana)).find((x) => x.leaveType.id === Sick)!;
    await submit(future("2027-03-01"), future("2027-03-07"), Sick); // 5 working, 7 calendar
    const after = (await b.repo.getBalances(ana)).find((x) => x.leaveType.id === Sick)!;
    expect(after.pending).toBe(sick.pending + 5);
    expect(after.available).toBe(sick.available! - 5);
  });
});

describe("postgres only — the database keeps counts fixed and consistent", () => {
  it("days and day_count_rule can't be updated once stored", async () => {
    await postgres();
    for (const stmt of [
      `update leave_requests set days = 1 where id = '${ANA_YEAR_END}'`,
      `update leave_requests set day_count_rule = 'business' where id = '${ANA_YEAR_END}'`,
    ]) {
      await expect(db.query(stmt)).rejects.toMatchObject({
        constraint: "leave_requests_days_immutable",
      });
    }
  });

  it("a calendar count must equal the span; a business count can't exceed it", async () => {
    await postgres();
    const insert = (days: number, rule: string) =>
      db.query(
        `insert into leave_requests (user_id, leave_type_id, start_date, end_date, reason, days,
                                     day_count_rule)
         values ($1, $2, $3::date, $4::date, 'x', $5, $6)`,
        [ana, Unpaid, future("2027-03-01"), future("2027-03-05"), days, rule],
      );
    await expect(insert(4, "calendar")).rejects.toMatchObject({
      constraint: "leave_requests_calendar_days_exact",
    });
    await expect(insert(6, "business")).rejects.toMatchObject({
      constraint: "leave_requests_business_days_bound",
    });
  });

  it("migration backfill: every existing request gets its calendar count; ledger rows untouched", async () => {
    const FILE = "20261214000000_business_days.sql";
    const old = track(await migratedDb({ upTo: FILE }));
    await old.exec(seedFor(FILE));
    const ledgerBefore = (await old.query(`select * from balance_ledger order by id`)).rows;
    await old.exec(MIGRATIONS[MIGRATION_FILES.indexOf(FILE)]!);
    const rows = (
      await old.query<{ ok: boolean; rule: string }>(
        `select days = end_date - start_date + 1 ok, day_count_rule rule from leave_requests`,
      )
    ).rows;
    expect(rows.length).toBe(10);
    expect(rows.every((r) => r.ok && r.rule === "calendar")).toBe(true);
    expect((await old.query(`select * from balance_ledger order by id`)).rows).toEqual(
      ledgerBefore,
    );
  });

  it("ledger reconciliation still holds after business-day approvals and a cancellation", async () => {
    const b = await postgres();
    await cancelLeaveRequest({ userId: ana }, ANA_YEAR_END, { store: b.cancel }); // frees Ana's Vacation (TASK-084)
    const submit = (s: string, e: string) =>
      submitLeaveRequest(
        { userId: ana },
        { leaveTypeId: Vacation, startDate: s, endDate: e, reason: "Trip" },
        { store: b.submit, notifier },
      );
    const { request: one } = await submit(future("2027-03-01"), future("2027-03-07"));
    const { request: two } = await submit(future("2027-04-05"), future("2027-04-06"));
    for (const id of [one.id, two.id]) {
      await decideLeaveRequest(
        { userId: ben, role: "manager" },
        id,
        { decision: "approve" },
        { store: b.decide, notifier },
      );
    }
    await cancelLeaveRequest({ userId: ana }, two.id, { store: b.cancel });
    const recon = await db.query<{ ok: boolean }>(
      `select bool_and(l.total = b.balance) ok
         from leave_balances b
         join (select user_id, leave_type_id, sum(delta) total from balance_ledger
                group by user_id, leave_type_id) l
           on l.user_id = b.user_id and l.leave_type_id = b.leave_type_id`,
    );
    expect(recon.rows[0]!.ok).toBe(true);
  });
});

describe("parity — memory vs Postgres", () => {
  it("same stored counts, refusals and ledger for one script", async () => {
    const script = async (b: Backend) => {
      await cancelLeaveRequest({ userId: ana }, ANA_YEAR_END, { store: b.cancel }); // frees Ana's Vacation (TASK-084)
      await addHoliday(
        HR,
        { date: future("2027-03-03"), name: "Mid-week", kind: "company" },
        {
          store: b.holidays,
        },
      );
      const out: unknown[] = [];
      for (const [s, e] of [
        ["2027-03-01", "2027-03-05"],
        ["2027-03-08", "2027-03-21"],
        ["2027-03-27", "2027-03-28"],
      ] as const) {
        try {
          const { request } = await submitLeaveRequest(
            { userId: ana },
            { leaveTypeId: Vacation, startDate: future(s), endDate: future(e), reason: "Trip" },
            { store: b.submit, notifier },
          );
          await decideLeaveRequest(
            { userId: ben, role: "manager" },
            request.id,
            { decision: "approve" },
            { store: b.decide, notifier },
          );
          out.push([request.days, await b.row(request.id), await b.ledger(request.id)]);
        } catch (e) {
          out.push((e as { code: string }).code);
        }
      }
      return { out, balance: await b.balance(ana, Vacation) };
    };
    const pg = await script(await postgres());
    const mem = await script(await memory());
    expect(mem).toEqual(pg);
    expect(pg.out[0]).toEqual([
      4,
      { days: 4, rule: "business" },
      [{ source: "approval", delta: -4 }],
    ]);
    expect(pg.out[2]).toBe("VALIDATION_ERROR"); // a weekend
  });
});
