import type { PGlite } from "@electric-sql/pglite";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { memoryAccrualStore } from "@/lib/accrual/memory-store";
import { createPostgresAccrualStore } from "@/lib/accrual/postgres-store";
import type { AccrualStore } from "@/lib/accrual/store";
import { runMonthlyAccrual } from "@/lib/accrual/run";
import { addDays } from "@/lib/data/decimal";
import { LEAVE_TYPE_IDS, USER_IDS } from "@/lib/data/mock/fixtures";
import { mockDb, resetMockDb } from "@/lib/data/mock/store";
import { closeAfterEachTest, createTestDb } from "../db/helpers";

/**
 * TASK-035 (US-12, ADR-LeaveTrack-E006 §4) — the accrual job applies each scheduled recovery
 * inside the transaction that claims the month, exactly once, including catch-up. On BOTH
 * stores. The last fixture run is 2026-11-01, so a run in Feb 2027 claims Dec, Jan and Feb.
 *
 * Resolutions are seeded directly as `accepted` with their schedule (what TASK-033's accept
 * writes), so the periods are fixed instead of depending on today's date.
 */
const { sam, ana, carla } = USER_IDS;
const { Vacation, Sick } = LEAVE_TYPE_IDS;
const DEC = new Date("2026-12-02T02:00:00Z");
const JAN = new Date("2027-01-02T02:00:00Z");
const FEB = new Date("2027-02-15T02:00:00Z");
const RES_A = "70000000-0000-4000-8000-000000000001";
const RES_B = "70000000-0000-4000-8000-000000000002";
const SCHEDULE = [
  { period: "2026-12-01", amount: 0.5 },
  { period: "2027-01-01", amount: 0.5 },
  { period: "2027-02-01", amount: 0.25 },
];

type Ledger = { key: string; delta: number; after: number };
type Event = {
  resolutionId: string;
  before: number | null;
  after: number | null;
  details: Record<string, unknown>;
};
type Backend = {
  store: AccrualStore;
  seed(id: string, schedule: { period: string; amount: number }[]): Promise<void>;
  balance(user: string, type: string): Promise<number>;
  setRate(user: string, type: string, rate: number): Promise<void>;
  ledger(source: string, user: string, type: string): Promise<Ledger[]>;
  recoveryLedger(): Promise<Ledger[]>;
  events(): Promise<Event[]>;
  unapplied(): Promise<number>;
};

let db: PGlite;
const track = closeAfterEachTest(); // B30

async function postgres(): Promise<Backend> {
  const made = await createTestDb();
  db = track(made.db);
  const rows = async <T>(q: string, p: unknown[] = []) => (await db.query<T>(q, p)).rows;
  const ledgerRows = async (where: string, p: unknown[]) =>
    (
      await rows<{ k: string; d: string; a: string }>(
        `select source_key k, delta::text d, balance_after::text a from balance_ledger
          where ${where} order by source_key`,
        p,
      )
    ).map((r) => ({ key: r.k, delta: Number(r.d), after: Number(r.a) }));
  return {
    store: createPostgresAccrualStore(made.sql),
    async seed(id, schedule) {
      const total = schedule.reduce((s, x) => addDays(s, x.amount), 0);
      await db.query(
        `insert into balance_resolutions
           (id, user_id, leave_type_id, status, deficit_at_proposal, recovery_days_proposed,
            recovery_start_period, recovery_months, unpaid_days_applied, recovery_days_applied,
            respond_by, proposed_by, closed_at)
         values ($1, $2, $3, 'accepted', $4, $4, $5::date, $6, 0, $4,
                 now() + interval '1 day', $7, now())`,
        [id, sam, Vacation, total, schedule[0]!.period, schedule.length, carla],
      );
      for (const s of schedule) {
        await db.query(
          `insert into balance_recoveries (resolution_id, period, amount) values ($1, $2::date, $3)`,
          [id, s.period, s.amount],
        );
      }
    },
    async balance(user, type) {
      return Number(
        (
          await rows<{ b: string }>(
            `select balance::text b from leave_balances where user_id = $1 and leave_type_id = $2`,
            [user, type],
          )
        )[0]!.b,
      );
    },
    async setRate(user, type, rate) {
      await db.query(
        `update leave_policies set accrual_per_month = $3 where user_id = $1 and leave_type_id = $2`,
        [user, type, rate],
      );
    },
    ledger: (source, user, type) =>
      ledgerRows(`source = $1 and user_id = $2 and leave_type_id = $3`, [source, user, type]),
    recoveryLedger: () => ledgerRows(`source_key like 'recovery:%'`, []),
    async events() {
      return (
        await rows<{ r: string; b: string | null; a: string | null; d: Record<string, unknown> }>(
          `select resolution_id r, balance_before::text b, balance_after::text a, details d
             from balance_resolution_events where action = 'recovery_applied'
            order by details->>'period', resolution_id`,
        )
      ).map((e) => ({
        resolutionId: e.r,
        before: e.b === null ? null : Number(e.b),
        after: e.a === null ? null : Number(e.a),
        details: e.d,
      }));
    },
    async unapplied() {
      return (
        await rows<{ n: number }>(
          `select count(*)::int n from balance_recoveries where applied_at is null`,
        )
      )[0]!.n;
    },
  };
}

async function memory(): Promise<Backend> {
  resetMockDb();
  const ledgerRows = (pred: (e: (typeof mockDb.balanceLedger)[number]) => boolean) =>
    mockDb.balanceLedger
      .filter(pred)
      .map((e) => ({ key: e.sourceKey, delta: e.delta, after: e.balanceAfter }))
      .sort((a, b) => a.key.localeCompare(b.key));
  return {
    store: memoryAccrualStore,
    async seed(id, schedule) {
      const total = schedule.reduce((s, x) => addDays(s, x.amount), 0);
      const now = new Date().toISOString();
      mockDb.balanceResolutions.push({
        id,
        userId: sam,
        leaveTypeId: Vacation,
        status: "accepted",
        deficitAtProposal: total,
        unpaidDaysProposed: 0,
        recoveryDaysProposed: total,
        recoveryStartPeriod: schedule[0]!.period,
        recoveryMonths: schedule.length,
        respondBy: now,
        proposalNumber: 1,
        proposedBy: carla,
        proposedAt: now,
        closedAt: now,
        supersedesId: null,
        unpaidDaysApplied: 0,
        recoveryDaysApplied: total,
        responseReason: null,
        decidedBy: null,
        finalReason: null,
      });
      for (const s of schedule) {
        mockDb.balanceRecoveries.push({
          id: crypto.randomUUID(),
          resolutionId: id,
          ...s,
          appliedAt: null,
        });
      }
    },
    async balance(user, type) {
      return mockDb.leaveBalances.find((b) => b.userId === user && b.leaveTypeId === type)!.balance;
    },
    async setRate(user, type, rate) {
      mockDb.leavePolicies.find(
        (p) => p.userId === user && p.leaveTypeId === type,
      )!.accrualPerMonth = rate;
    },
    ledger: async (source, user, type) =>
      ledgerRows((e) => e.source === source && e.userId === user && e.leaveTypeId === type),
    recoveryLedger: async () => ledgerRows((e) => e.sourceKey.startsWith("recovery:")),
    async events() {
      return mockDb.balanceResolutionEvents
        .filter((e) => e.action === "recovery_applied")
        .map((e) => ({
          resolutionId: e.resolutionId,
          before: e.balanceBefore,
          after: e.balanceAfter,
          details: e.details,
        }))
        .sort(
          (a, b) =>
            String(a.details.period).localeCompare(String(b.details.period)) ||
            a.resolutionId.localeCompare(b.resolutionId),
        );
    },
    async unapplied() {
      return mockDb.balanceRecoveries.filter((r) => r.appliedAt === null).length;
    },
  };
}

const run = (b: Backend, now: Date) =>
  runMonthlyAccrual({ store: b.store }, { trigger: "cron", now });
const rate = (user: string, type: string) =>
  mockDb.leavePolicies.find((p) => p.userId === user && p.leaveTypeId === type)!.accrualPerMonth;

afterEach(() => resetMockDb());

describe.each<[string, () => Promise<Backend>]>([
  ["postgres", postgres],
  ["memory", memory],
])("%s store — recovery deductions in the accrual job", (_name, make) => {
  let b: Backend;
  let samVacationRate: number;
  beforeEach(async () => {
    resetMockDb();
    samVacationRate = rate(sam, Vacation); // fixtures == seed (schema drift tests)
    b = await make();
  });

  it("AC1: catch-up deducts each scheduled period exactly once; a re-run changes nothing", async () => {
    await b.seed(RES_A, SCHEDULE);
    const before = await b.balance(sam, Vacation);

    const res = await run(b, FEB);
    expect(res.accrued.map((a) => [a.period, a.recoveriesApplied, a.daysRecovered])).toEqual([
      ["2026-12-01", 1, 0.5],
      ["2027-01-01", 1, 0.5],
      ["2027-02-01", 1, 0.25],
    ]);
    const expected = addDays(addDays(before, 3 * samVacationRate), -1.25);
    expect(await b.balance(sam, Vacation)).toBe(expected);
    expect((await b.recoveryLedger()).map((l) => [l.key, l.delta])).toEqual([
      [`recovery:${RES_A}:2026-12-01`, -0.5],
      [`recovery:${RES_A}:2027-01-01`, -0.5],
      [`recovery:${RES_A}:2027-02-01`, -0.25],
    ]);
    expect(await b.unapplied()).toBe(0);
    const events = await b.events();
    expect(events.map((e) => e.details)).toEqual(
      SCHEDULE.map((s) => ({ period: s.period, amount: s.amount, accrualPeriod: s.period })),
    );
    for (const e of events) expect(addDays(e.before!, -Number(e.details.amount))).toBe(e.after);

    const again = await run(b, FEB);
    expect(again.accrued).toEqual([]);
    expect(await b.balance(sam, Vacation)).toBe(expected);
    expect(await b.recoveryLedger()).toHaveLength(3);
    expect(await b.events()).toHaveLength(3);
  });

  it("the month's credit lands before its deduction (ledger balance_after sequence)", async () => {
    await b.seed(RES_A, SCHEDULE);
    await run(b, DEC);
    const [credit] = await b.ledger("accrual", sam, Vacation);
    const [debit] = await b.ledger("recovery", sam, Vacation);
    expect(debit!.after).toBe(addDays(credit!.after, -0.5));
  });

  it("AC2: only the resolution's leave type is deducted; siblings and other users accrue normally", async () => {
    await b.seed(RES_A, SCHEDULE);
    const samSick = await b.balance(sam, Sick);
    const anaVacation = await b.balance(ana, Vacation);
    await run(b, FEB);
    expect(await b.balance(sam, Sick)).toBe(addDays(samSick, 3 * rate(sam, Sick)));
    expect(await b.balance(ana, Vacation)).toBe(addDays(anaVacation, 3 * rate(ana, Vacation)));
    expect(await b.ledger("recovery", sam, Sick)).toEqual([]);
    expect(await b.ledger("recovery", ana, Vacation)).toEqual([]);
  });

  it("AC3: a later policy change does not alter the agreed amounts", async () => {
    await b.seed(RES_A, SCHEDULE);
    await b.setRate(sam, Vacation, 2);
    const res = await run(b, FEB);
    expect(res.accrued.map((a) => a.daysRecovered)).toEqual([0.5, 0.5, 0.25]);
    expect((await b.recoveryLedger()).map((l) => l.delta)).toEqual([-0.5, -0.5, -0.25]);
  });

  it("a schedule row for an already-claimed month (late accept) is applied once at the next claim", async () => {
    await run(b, DEC); // December claimed with nothing scheduled
    await b.seed(RES_A, SCHEDULE.slice(0, 2)); // Dec + Jan written afterwards
    const res = await run(b, JAN);
    expect(res.accrued).toEqual([
      expect.objectContaining({ period: "2027-01-01", recoveriesApplied: 2, daysRecovered: 1 }),
    ]);
    expect((await b.events()).map((e) => e.details)).toEqual([
      { period: "2026-12-01", amount: 0.5, accrualPeriod: "2027-01-01" },
      { period: "2027-01-01", amount: 0.5, accrualPeriod: "2027-01-01" },
    ]);
    await run(b, JAN);
    expect(await b.recoveryLedger()).toHaveLength(2);
  });

  it("two resolutions on the same balance each get their own ledger row and balance_after", async () => {
    await b.seed(RES_A, [{ period: "2026-12-01", amount: 0.5 }]);
    await b.seed(RES_B, [{ period: "2026-12-01", amount: 0.25 }]);
    const res = await run(b, DEC);
    expect(res.accrued[0]).toMatchObject({ recoveriesApplied: 2, daysRecovered: 0.75 });
    const [a, c] = await b.events();
    expect([a!.resolutionId, c!.resolutionId]).toEqual([RES_A, RES_B]);
    expect(c!.before).toBe(a!.after);
    expect(await b.recoveryLedger()).toHaveLength(2);
  });
});

describe("AC4 — postgres: a failing deduction rolls back the accrual and the deductions together", () => {
  it("break-and-restore: nothing is written while it fails; the retry applies everything once", async () => {
    const b = await postgres();
    await b.seed(RES_A, SCHEDULE);
    const before = await b.balance(sam, Vacation);
    const runs = async () =>
      (await db.query<{ n: number }>(`select count(*)::int n from accrual_runs`)).rows[0]!.n;
    const runsBefore = await runs();
    const ledgerBefore = (
      await db.query<{ n: number }>(`select count(*)::int n from balance_ledger`)
    ).rows[0]!.n;

    await db.exec(`
      create function test_break_recovery() returns trigger language plpgsql as $$
      begin raise exception 'probe: recovery event refused'; end $$;
      create trigger test_break_recovery before insert on balance_resolution_events
        for each row when (new.action = 'recovery_applied') execute function test_break_recovery();
    `);
    await expect(run(b, FEB)).rejects.toThrow(/probe: recovery event refused/);
    expect(await runs()).toBe(runsBefore);
    expect(await b.balance(sam, Vacation)).toBe(before);
    expect(
      (await db.query<{ n: number }>(`select count(*)::int n from balance_ledger`)).rows[0]!.n,
    ).toBe(ledgerBefore);
    expect(await b.unapplied()).toBe(3);

    await db.exec(`drop trigger test_break_recovery on balance_resolution_events`);
    const res = await run(b, FEB);
    expect(res.accrued.map((a) => a.recoveriesApplied)).toEqual([1, 1, 1]);
    expect(await b.unapplied()).toBe(0);
    expect(await b.recoveryLedger()).toHaveLength(3);
  });
});

describe("parity — memory vs Postgres with recoveries (ADR-LeaveTrack-E006: parity tests)", () => {
  it("same results, balances, recovery ledger and events for the same schedule and script", async () => {
    const script = async (b: Backend) => {
      await b.seed(RES_A, SCHEDULE);
      await b.seed(RES_B, [{ period: "2027-01-01", amount: 0.33 }]);
      const out = [await run(b, DEC), await run(b, DEC), await run(b, FEB)];
      return {
        out,
        samVacation: await b.balance(sam, Vacation),
        samSick: await b.balance(sam, Sick),
        ledger: await b.recoveryLedger(),
        events: await b.events(),
      };
    };
    const pg = await script(await postgres());
    const mem = await script(await memory());
    expect(mem).toEqual(pg);
    expect(pg.out[2]!.accrued.map((a) => a.daysRecovered)).toEqual([0.83, 0.25]);
  });
});

describe("concurrency — postgres: overlapping catch-up runs apply each recovery once", () => {
  // PGlite serialises transactions (see concurrency.test.ts); this proves the claim-or-skip
  // logic also gates the deductions — a run that loses the month claim deducts nothing.
  it("three identical runs at once: three deductions in total, never six or nine", async () => {
    const b = await postgres();
    await b.seed(RES_A, SCHEDULE);
    const before = await b.balance(sam, Vacation);
    const results = await Promise.allSettled([run(b, FEB), run(b, FEB), run(b, JAN)]);
    expect(results.every((r) => r.status === "fulfilled")).toBe(true);
    const applied = results.flatMap((r) =>
      r.status === "fulfilled" ? r.value.accrued.map((a) => a.recoveriesApplied) : [],
    );
    expect(applied.reduce((s, n) => s + n, 0)).toBe(3);
    expect(await b.recoveryLedger()).toHaveLength(3);
    expect(await b.events()).toHaveLength(3);
    expect(await b.balance(sam, Vacation)).toBe(
      addDays(addDays(before, 3 * rate(sam, Vacation)), -1.25),
    );
  });
});
