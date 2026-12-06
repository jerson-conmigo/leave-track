import type { PGlite } from "@electric-sql/pglite";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { memoryAccrualStore } from "@/lib/accrual/memory-store";
import { createPostgresAccrualStore } from "@/lib/accrual/postgres-store";
import type { AccrualStore } from "@/lib/accrual/store";
import { runMonthlyAccrual } from "@/lib/accrual/run";
import { isAppError } from "@/lib/api/errors";
import { addDays } from "@/lib/data/decimal";
import { LEAVE_TYPE_IDS, USER_IDS } from "@/lib/data/mock/fixtures";
import { mockRepository } from "@/lib/data/mock/repository";
import { mockDb, resetMockDb } from "@/lib/data/mock/store";
import { createPostgresRepository } from "@/lib/data/postgres-repository";
import type { LeaveRepository } from "@/lib/data/repositories";
import { toAppError } from "@/lib/db/errors";
import { memoryHolidayStore } from "@/lib/holidays/memory-store";
import { createPostgresHolidayStore } from "@/lib/holidays/postgres-store";
import { addHoliday } from "@/lib/holidays/service";
import type { HolidayStore } from "@/lib/holidays/store";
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
import { memoryPolicyStore } from "@/lib/policies/memory-store";
import { createPostgresPolicyStore } from "@/lib/policies/postgres-store";
import { schedulePolicy } from "@/lib/policies/schedule";
import type { PolicyStore } from "@/lib/policies/store";
import { memoryWorkRequestStore } from "@/lib/work-requests/memory-store";
import { createPostgresWorkRequestStore } from "@/lib/work-requests/postgres-store";
import {
  cancelWorkRequest,
  decideWorkRequest,
  processPayrollRecord,
  submitWorkRequest,
} from "@/lib/work-requests/service";
import type { WorkRequestStore } from "@/lib/work-requests/store";
import { closeAfterEachTest, createTestDb, migratedDb } from "../db/helpers";
import { future } from "../support/dates";

/**
 * TASK-038 Phase B — Holiday / Rest Day Work Requests on BOTH stores: server-side classification,
 * one live request per date, TASK-026 routing (Ana → Ben; Ben → Carla), CTO credited exactly
 * once and spendable as leave, cash → one payroll record processed by HR, append-only history.
 * Work dates are recent PAST days chosen by weekday (the request window is 60 days back).
 */
const { ana, ben, carla, jordan, maya } = USER_IDS;
const { CTO, Vacation } = LEAVE_TYPE_IDS;
const HR = { userId: carla, role: "hr_admin" as const };
const BEN = { userId: ben, role: "manager" as const };
const notifier: Notifier = {
  leaveRequestSubmitted: vi.fn().mockResolvedValue(undefined),
  leaveRequestDecided: vi.fn().mockResolvedValue(undefined),
};

/**
 * Deterministic dates (remediation of the TASK-038 validation): the clock is injected (`now`) and
 * every work date is a fixed March 2027 day, clear of the seeded SAMPLE holidays (Dec 25/30 2026,
 * Jan 1 2027) — so results never depend on the day the suite runs.
 */
const NOW = new Date("2027-03-20T10:00:00Z"); // a Saturday
const SAT = "2027-03-13";
const SUN = "2027-03-14";
const TUE = "2027-03-09"; // an ordinary working day
const WED = "2027-03-10";
const THU = "2027-03-11";
const FRI = "2027-03-12";
const SAT2 = "2027-03-06";
const FUTURE = "2027-03-27"; // after NOW
const TOO_OLD = "2027-01-16"; // 63 days before NOW (window: 60)

type Backend = {
  store: WorkRequestStore;
  holidays: HolidayStore;
  policies: PolicyStore;
  accrual: AccrualStore;
  submitStore: SubmitStore;
  decideStore: DecideStore;
  cancelStore: CancelStore;
  repo: LeaveRepository;
  ctoBalance(userId: string): Promise<number>;
  compensationLedger(): Promise<{ key: string; delta: number }[]>;
  payrollCount(): Promise<number>;
  dropCtoSetting(): Promise<void>;
  /** Every (user, type): the balance equals the sum of its ledger deltas. */
  reconciled(): Promise<boolean>;
};

let db: PGlite;
const track = closeAfterEachTest(); // B30

async function postgres(): Promise<Backend> {
  const made = await createTestDb();
  db = track(made.db);
  return {
    store: createPostgresWorkRequestStore(made.sql),
    holidays: createPostgresHolidayStore(made.sql),
    policies: createPostgresPolicyStore(made.sql),
    accrual: createPostgresAccrualStore(made.sql),
    submitStore: createPostgresSubmitStore(made.sql),
    decideStore: createPostgresDecideStore(made.sql),
    cancelStore: createPostgresCancelStore(made.sql),
    repo: createPostgresRepository(made.sql),
    async ctoBalance(userId) {
      const r = await db.query<{ b: string }>(
        `select balance::text b from leave_balances where user_id = $1 and leave_type_id = $2`,
        [userId, CTO],
      );
      return r.rows[0] ? Number(r.rows[0].b) : 0;
    },
    async compensationLedger() {
      return (
        await db.query<{ k: string; d: string }>(
          `select source_key k, delta::text d from balance_ledger where source = 'compensation'
            order by source_key`,
        )
      ).rows.map((r) => ({ key: r.k, delta: Number(r.d) }));
    },
    async payrollCount() {
      return (
        await db.query<{ n: number }>(`select count(*)::int n from payroll_compensation_records`)
      ).rows[0]!.n;
    },
    async dropCtoSetting() {
      await db.query(`delete from app_settings where key = 'cto_hours_per_day'`);
    },
    async reconciled() {
      const r = await db.query<{ ok: boolean }>(
        `select bool_and(coalesce(l.total, 0) = b.balance) ok
           from leave_balances b
           left join (select user_id, leave_type_id, sum(delta) total from balance_ledger
                       group by user_id, leave_type_id) l
             on l.user_id = b.user_id and l.leave_type_id = b.leave_type_id`,
      );
      return r.rows[0]!.ok;
    },
  };
}

async function memory(): Promise<Backend> {
  resetMockDb();
  return {
    store: memoryWorkRequestStore,
    holidays: memoryHolidayStore,
    policies: memoryPolicyStore,
    accrual: memoryAccrualStore,
    submitStore: memorySubmitStore,
    decideStore: memoryDecideStore,
    cancelStore: memoryCancelStore,
    repo: mockRepository,
    async ctoBalance(userId) {
      return (
        mockDb.leaveBalances.find((b) => b.userId === userId && b.leaveTypeId === CTO)?.balance ?? 0
      );
    },
    async compensationLedger() {
      return mockDb.balanceLedger
        .filter((e) => e.source === "compensation")
        .map((e) => ({ key: e.sourceKey, delta: e.delta }))
        .sort((a, b) => a.key.localeCompare(b.key));
    },
    async payrollCount() {
      return mockDb.payrollRecords.length;
    },
    async dropCtoSetting() {
      const i = mockDb.appSettings.findIndex((s) => s.key === "cto_hours_per_day");
      mockDb.appSettings.splice(i, 1);
    },
    async reconciled() {
      return mockDb.leaveBalances.every(
        (b) =>
          mockDb.balanceLedger
            .filter((e) => e.userId === b.userId && e.leaveTypeId === b.leaveTypeId)
            .reduce((sum, e) => addDays(sum, e.delta), 0) === b.balance,
      );
    },
  };
}

afterEach(() => resetMockDb());

async function failure(p: Promise<unknown>) {
  const e = await p.then(
    () => null,
    (err: unknown) => err,
  );
  expect(e, "expected a rejection").not.toBeNull();
  const known = isAppError(e) ? e : toAppError(e);
  expect(known, String(e)).toBeTruthy();
  return { code: known!.code, status: known!.status, message: known!.message };
}

describe.each<[string, () => Promise<Backend>]>([
  ["postgres", postgres],
  ["memory", memory],
])("%s store — holiday / rest day work requests", (_name, make) => {
  let b: Backend;
  beforeEach(async () => {
    b = await make();
  });
  const submit = (input: Record<string, unknown>, userId: string = ana) =>
    submitWorkRequest(
      { userId },
      { workDate: SAT, hours: 8, compensation: "cto", reason: "Release weekend", ...input },
      { store: b.store, now: NOW },
    );
  const decide = (id: string, input: Record<string, unknown>, who: { userId: string } = BEN) =>
    decideWorkRequest(who, id, input, { store: b.store });
  const holiday = (date: string, kind: string) =>
    addHoliday(HR, { date, name: `Holiday ${kind}`, kind }, { store: b.holidays });

  describe("classification comes from the calendar, never the employee", () => {
    it("weekend → rest_day; each holiday kind; a Saturday holiday is combined; a weekday is refused", async () => {
      await holiday(WED, "regular");
      await holiday(THU, "special_non_working");
      await holiday(FRI, "company");
      await holiday(SAT2, "regular");
      const got = [];
      for (const workDate of [SAT, SUN, WED, THU, FRI, SAT2]) {
        // classification in the body is ignored (not part of the schema)
        got.push((await submit({ workDate, classification: "regular_holiday" })).request);
      }
      expect(got.map((r) => r.classification)).toEqual([
        "rest_day",
        "rest_day",
        "regular_holiday",
        "special_non_working_holiday",
        "company_holiday",
        "rest_day_regular_holiday",
      ]);
      expect(got[2]!.holidayName).toBe("Holiday regular");
      const weekday = await failure(submit({ workDate: TUE })); // an ordinary Tuesday
      expect(weekday).toMatchObject({ status: 400 });
      expect(weekday.message).toMatch(/ordinary working day/);
    });

    it("invalid details are refused with 400; future dates and > 60 days back too", async () => {
      for (const input of [
        { hours: 0 },
        { hours: 25 },
        { hours: 1.234 },
        { reason: "x" },
        { compensation: "both" },
        { workDate: FUTURE },
        { workDate: TOO_OLD },
      ]) {
        expect(await failure(submit(input)), JSON.stringify(input)).toMatchObject({ status: 400 });
      }
    });
  });

  describe("one live request per date (no duplicate compensation)", () => {
    it("a second pending/approved request for the date is 409; after reject or withdraw it's allowed", async () => {
      const { request } = await submit({});
      expect(await failure(submit({ compensation: "cash" }))).toMatchObject({ status: 409 });
      await decide(request.id, { decision: "reject", reason: "Not required that day" });
      const again = await submit({ compensation: "cash" });
      await cancelWorkRequest({ userId: ana }, again.request.id, { store: b.store });
      await expect(submit({})).resolves.toBeTruthy();
    });
  });

  describe("approval (TASK-026 routing)", () => {
    it("self-approval is refused; a non-report gets 404; a reject needs a reason", async () => {
      const own = await submit({}, ben); // Ben's approver is Carla (HR)
      expect(await failure(decide(own.request.id, { decision: "approve" }, BEN))).toMatchObject({
        status: 403,
      });
      const anas = await submit({});
      expect(
        await failure(decide(anas.request.id, { decision: "approve" }, { userId: maya })),
      ).toMatchObject({ status: 404 });
      expect(await failure(decide(anas.request.id, { decision: "reject" }))).toMatchObject({
        status: 400,
      });
      // HR decides the manager's own request.
      const decided = await decide(own.request.id, { decision: "approve" }, HR);
      expect(decided.request).toMatchObject({ status: "approved", decidedBy: carla });
    });

    it("CTO approval credits exactly once (hours ÷ 8) and is spendable through normal leave", async () => {
      const { request } = await submit({ hours: 16 });
      const before = await b.ctoBalance(ana);
      const res = await decide(request.id, { decision: "approve" });
      expect(res).toMatchObject({ request: { ctoDays: 2, status: "approved" }, payroll: null });
      expect(await b.compensationLedger()).toEqual([
        { key: `compensation:${request.id}`, delta: 2 },
      ]);
      expect(await b.ctoBalance(ana)).toBe(before + 2);
      // A repeat approval (or a racing one) changes nothing.
      expect(await failure(decide(request.id, { decision: "approve" }))).toMatchObject({
        status: 409,
      });
      expect(await b.compensationLedger()).toHaveLength(1);
      expect(await b.payrollCount()).toBe(0);
      // …and a later REJECT can't overturn the approval (status-guarded update).
      expect(
        await failure(decide(request.id, { decision: "reject", reason: "Changed my mind" })),
      ).toMatchObject({ status: 409 });
      expect((await b.repo.listMyWorkRequests(ana))[0]!.status).toBe("approved");

      // Spend it: 3 working days is refused (CTO can't go negative); 2 is fine.
      const leave = (s: string, e: string) =>
        submitLeaveRequest(
          { userId: ana },
          { leaveTypeId: CTO, startDate: future(s), endDate: future(e), reason: "Using CTO" },
          { store: b.submitStore, notifier },
        );
      expect(await failure(leave("2027-03-01", "2027-03-03"))).toMatchObject({ status: 400 });
      const spend = await leave("2027-03-01", "2027-03-02");
      expect(spend.request.days).toBe(2);
      await decideLeaveRequest(
        { userId: ben, role: "manager" },
        spend.request.id,
        { decision: "approve" },
        { store: b.decideStore, notifier },
      );
      expect(await b.ctoBalance(ana)).toBe(before);
      await cancelLeaveRequest({ userId: ana }, spend.request.id, { store: b.cancelStore });
      expect(await b.ctoBalance(ana)).toBe(before + 2);
    });

    it("CTO ledger reconciliation: credit → leave usage → cancellation reversal → balances = ledger", async () => {
      const { request } = await submit({ hours: 12 }); // 1.5 CTO days
      await decide(request.id, { decision: "approve" });
      const leave = await submitLeaveRequest(
        { userId: ana },
        {
          leaveTypeId: CTO,
          startDate: future("2027-03-01"), // a Monday (weekday-stable), ≥ 60 days ahead
          endDate: future("2027-03-01"),
          reason: "Using CTO",
        },
        { store: b.submitStore, notifier },
      );
      expect(leave.request.days).toBe(1);
      await decideLeaveRequest(
        { userId: ben, role: "manager" },
        leave.request.id,
        { decision: "approve" },
        { store: b.decideStore, notifier },
      );
      expect(await b.ctoBalance(ana)).toBe(0.5);
      await cancelLeaveRequest({ userId: ana }, leave.request.id, { store: b.cancelStore });
      expect(await b.ctoBalance(ana)).toBe(1.5);
      expect(await b.compensationLedger()).toEqual([
        { key: `compensation:${request.id}`, delta: 1.5 },
      ]);
      expect(await b.reconciled()).toBe(true);
    });

    it("cash approval creates exactly one payroll record; HR marks it processed once", async () => {
      const { request } = await submit({ compensation: "cash", hours: 6 });
      const res = await decide(request.id, { decision: "approve" });
      expect(res.request.ctoDays).toBeNull();
      expect(res.payroll).toMatchObject({
        status: "approved",
        hours: 6,
        classification: "rest_day",
      });
      expect(await b.payrollCount()).toBe(1);
      expect(await b.compensationLedger()).toEqual([]);
      expect(
        await failure(processPayrollRecord(BEN, res.payroll!.id, {}, { store: b.store })),
      ).toMatchObject({ status: 403 });
      const done = await processPayrollRecord(
        HR,
        res.payroll!.id,
        { payrollReference: "PR-2026-12" },
        { store: b.store, now: NOW },
      );
      expect(done.record).toMatchObject({
        status: "processed",
        processedBy: carla,
        payrollReference: "PR-2026-12",
      });
      expect(
        await failure(processPayrollRecord(HR, res.payroll!.id, {}, { store: b.store })),
      ).toMatchObject({ status: 409 });
      const listed = (await b.repo.listPayrollRecords())[0]!;
      expect(listed).toMatchObject({ employeeName: "Ana Reyes", processedByName: "Carla Diaz" });
    });

    it("rejection and withdrawal create no credit and no payroll record", async () => {
      const r1 = await submit({ compensation: "cash" });
      await decide(r1.request.id, { decision: "reject", reason: "Covered by the rota" });
      const r2 = await submit({ workDate: SUN });
      await cancelWorkRequest({ userId: ana }, r2.request.id, { store: b.store });
      expect(
        await failure(cancelWorkRequest({ userId: ana }, r1.request.id, { store: b.store })),
      ).toMatchObject({ status: 409 });
      expect(await b.compensationLedger()).toEqual([]);
      expect(await b.payrollCount()).toBe(0);
    });

    it("CTO can't be approved while HR's hours-per-day setting is missing (409, nothing written)", async () => {
      const { request } = await submit({});
      await b.dropCtoSetting();
      expect(await failure(decide(request.id, { decision: "approve" }))).toMatchObject({
        status: 409,
      });
      expect((await b.repo.listMyWorkRequests(ana))[0]!.status).toBe("pending");
      expect(await b.compensationLedger()).toEqual([]);
    });
  });

  describe("visibility, history and CTO boundaries", () => {
    it("employees see their own; approvers their reports'; HR everything; history is complete", async () => {
      const a = await submit({ compensation: "cash" });
      await submit({}, jordan);
      await submit({}, ben);
      expect((await b.repo.listMyWorkRequests(ana)).map((w) => w.id)).toEqual([a.request.id]);
      const team = await b.repo.listTeamWorkRequests(ben, { status: "pending" });
      expect(team.map((w) => w.employeeName).sort()).toEqual(["Ana Reyes", "Jordan Lee"]);
      expect(await b.repo.listAllWorkRequests()).toHaveLength(3);

      const { payroll } = await decide(a.request.id, { decision: "approve" });
      await processPayrollRecord(HR, payroll!.id, {}, { store: b.store });
      const events = await b.repo.listWorkRequestEvents(a.request.id);
      expect(events.map((e) => [e.action, e.actorName])).toEqual([
        ["submitted", "Ana Reyes"],
        ["approved", "Ben Ortiz"],
        ["payroll_processed", "Carla Diaz"],
      ]);
    });

    it("CTO never gets an accrual policy, and the monthly accrual never credits it", async () => {
      expect(
        await failure(
          schedulePolicy(
            HR,
            { userId: ana, leaveTypeId: CTO, accrualPerMonth: 1, effectiveFrom: "2026-12-01" },
            { store: b.policies, now: new Date("2026-11-20T00:00:00Z") },
          ),
        ),
      ).toMatchObject({ status: 400 });
      await runMonthlyAccrual(
        { store: b.accrual },
        { trigger: "manual", now: new Date("2026-12-02T00:00:00Z") },
      );
      expect(await b.ctoBalance(ana)).toBe(0);
      // Vacation still accrues (Phase A / TASK-039 untouched).
      const vac = (await b.repo.getBalances(ana)).find((x) => x.leaveType.id === Vacation)!;
      expect(vac.accrualPerMonth).toBe(1.25);
    });
  });
});

describe("postgres only — the transition guard holds on its own (validation remediation)", () => {
  /** The three unique backstops that used to mask a missing pending check. */
  const dropBackstops = `
    alter table notification_outbox drop constraint notification_outbox_idempotency_key_key;
    alter table balance_ledger drop constraint balance_ledger_source_key_key;
    alter table payroll_compensation_records drop constraint payroll_compensation_records_request_key;`;
  const approvedCash = async (b: Backend) => {
    const { request } = await submitWorkRequest(
      { userId: ana },
      { workDate: SAT, hours: 4, compensation: "cash", reason: "Release" },
      { store: b.store, now: NOW },
    );
    await decideWorkRequest(BEN, request.id, { decision: "approve" }, { store: b.store });
    return request.id;
  };

  it("DATABASE guard: raw SQL can't change a decided/withdrawn request, edit a pending one, or delete", async () => {
    const b = await postgres();
    await db.exec(dropBackstops);
    const id = await approvedCash(b);
    for (const stmt of [
      `update work_requests set status = 'rejected', decision_reason = 'flip' where id = $1`,
      `update work_requests set status = 'pending', decided_by = null, decided_at = null where id = $1`,
      `update work_requests set status = 'cancelled', decided_by = null, decided_at = null where id = $1`,
      `update work_requests set reason = 'rewritten' where id = $1`,
      `delete from work_requests where id = $1`,
    ]) {
      await expect(db.query(stmt, [id]), stmt).rejects.toMatchObject({
        constraint: "work_requests_transition_guard",
      });
    }
    const { request: pending } = await submitWorkRequest(
      { userId: ana },
      { workDate: SUN, hours: 2, compensation: "cto", reason: "Cover" },
      { store: b.store, now: NOW },
    );
    await expect(
      db.query(`update work_requests set hours = 9 where id = $1`, [pending.id]),
    ).rejects.toMatchObject({ constraint: "work_requests_transition_guard" });
    // The one permitted change still works (pending → cancelled).
    await cancelWorkRequest({ userId: ana }, pending.id, { store: b.store });
    const rows = (
      await db.query<{ id: string; status: string }>(
        `select id, status from work_requests order by status`,
      )
    ).rows.map((r) => r.status);
    expect(rows).toEqual(["approved", "cancelled"]);
  });

  it("APPLICATION guard: with the trigger AND every backstop removed, a second decision is still 409", async () => {
    const b = await postgres();
    await db.exec(dropBackstops);
    await db.exec(`drop trigger work_requests_transition on work_requests`);
    const id = await approvedCash(b);
    expect(
      await failure(
        decideWorkRequest(BEN, id, { decision: "reject", reason: "flip it" }, { store: b.store }),
      ),
    ).toMatchObject({ status: 409 });
    expect(
      await failure(decideWorkRequest(BEN, id, { decision: "approve" }, { store: b.store })),
    ).toMatchObject({ status: 409 });
    const { request } = await submitWorkRequest(
      { userId: ana },
      { workDate: SUN, hours: 8, compensation: "cto", reason: "Cover" },
      { store: b.store, now: NOW },
    );
    await decideWorkRequest(BEN, request.id, { decision: "approve" }, { store: b.store });
    expect(
      await failure(
        decideWorkRequest(BEN, request.id, { decision: "approve" }, { store: b.store }),
      ),
    ).toMatchObject({ status: 409 });
    const status = (
      await db.query<{ s: string }>(`select status s from work_requests where id = $1`, [id])
    ).rows[0]!.s;
    expect(status).toBe("approved");
    expect(await b.compensationLedger()).toHaveLength(1);
    expect(await b.payrollCount()).toBe(1);
  });
});

describe("postgres only — the CTO conversion must be HR-confirmed (validation remediation)", () => {
  it("migrations ship NO value; a value without the confirming HR Admin is refused", async () => {
    const bare = track(await migratedDb());
    expect(
      (await bare.query(`select 1 from app_settings where key = 'cto_hours_per_day'`)).rows,
    ).toEqual([]);
    await expect(
      bare.query(`insert into app_settings (key, value) values ('cto_hours_per_day', '8')`),
    ).rejects.toMatchObject({ constraint: "app_settings_cto_hours_per_day_confirmed" });
  });

  it("with no confirmed value, CTO approval is refused (409) and nothing is written", async () => {
    const b = await postgres();
    await db.query(`delete from app_settings where key = 'cto_hours_per_day'`);
    const { request } = await submitWorkRequest(
      { userId: ana },
      { workDate: SAT, hours: 8, compensation: "cto", reason: "Release" },
      { store: b.store, now: NOW },
    );
    expect(
      await failure(
        decideWorkRequest(BEN, request.id, { decision: "approve" }, { store: b.store }),
      ),
    ).toMatchObject({ status: 409 });
    expect(await b.compensationLedger()).toEqual([]);
  });
});

describe("postgres only — the database enforces it", () => {
  it("self-decision, duplicate live date, a second payroll record and history edits are refused", async () => {
    const b = await postgres();
    const { request } = await submitWorkRequest(
      { userId: ana },
      { workDate: SAT, hours: 4, compensation: "cash", reason: "Release" },
      { store: b.store, now: NOW },
    );
    await expect(
      db.query(
        `update work_requests set status = 'approved', decided_by = user_id, decided_at = now()
          where id = $1`,
        [request.id],
      ),
    ).rejects.toMatchObject({ constraint: "work_requests_no_self_decision" });
    await expect(
      db.query(
        `insert into work_requests (user_id, work_date, classification, hours, compensation, reason)
         values ($1, $2::date, 'rest_day', 2, 'cto', 'again')`,
        [ana, SAT],
      ),
    ).rejects.toMatchObject({ constraint: "work_requests_one_live_per_date" });
    const { payroll } = await decideWorkRequest(
      BEN,
      request.id,
      { decision: "approve" },
      {
        store: b.store,
      },
    );
    await expect(
      db.query(
        `insert into payroll_compensation_records (work_request_id, user_id, work_date, classification, hours)
         values ($1, $2, $3::date, 'rest_day', 4)`,
        [request.id, ana, SAT],
      ),
    ).rejects.toMatchObject({ constraint: "payroll_compensation_records_request_key" });
    await expect(
      db.query(`update payroll_compensation_records set hours = 9 where id = $1`, [payroll!.id]),
    ).rejects.toMatchObject({ constraint: "payroll_compensation_records_guard" });
    await expect(db.query(`delete from work_request_events`)).rejects.toMatchObject({
      constraint: "work_request_events_append_only",
    });
    await expect(
      db.query(
        `insert into leave_policy_versions (user_id, leave_type_id, accrual_per_month, effective_from)
         values ($1, $2, 1, '2026-12-01')`,
        [ana, CTO],
      ),
    ).rejects.toMatchObject({ constraint: "leave_type_must_accrue" });
  });

  it("three concurrent approvals credit CTO once (PGlite serialises: proves the guard, B42)", async () => {
    const b = await postgres();
    const { request } = await submitWorkRequest(
      { userId: ana },
      { workDate: SAT, hours: 8, compensation: "cto", reason: "Release" },
      { store: b.store, now: NOW },
    );
    const results = await Promise.allSettled(
      [0, 1, 2].map(() =>
        decideWorkRequest(BEN, request.id, { decision: "approve" }, { store: b.store }),
      ),
    );
    expect(results.filter((r) => r.status === "fulfilled")).toHaveLength(1);
    expect(await b.compensationLedger()).toHaveLength(1);
    expect(await b.ctoBalance(ana)).toBe(1);
  });

  it("a CTO balance can't even be made negative, so the resolution queue never lists one (D-6)", async () => {
    // TASK-059: D-6's below-zero part is decided — the floor trigger refuses it outright, so
    // CTO can never reach the resolution queue (which also filters non-accruing types).
    const b = await postgres();
    await expect(
      db.query(`insert into leave_balances (user_id, leave_type_id, balance) values ($1, $2, -1)`, [
        ana,
        CTO,
      ]),
    ).rejects.toMatchObject({ code: "23514", constraint: "leave_balances_non_accruing_floor" });
    expect((await b.repo.listResolutionQueue()).some((r) => r.leaveTypeId === CTO)).toBe(false);
  });
});

describe("parity — memory vs Postgres", () => {
  it("same requests, outcomes, ledger and payroll for one script", async () => {
    const script = async (b: Backend) => {
      await addHoliday(
        HR,
        { date: WED, name: "Mid-week holiday", kind: "regular" },
        {
          store: b.holidays,
        },
      );
      const out: unknown[] = [];
      const cto = await submitWorkRequest(
        { userId: ana },
        { workDate: SAT, hours: 6, compensation: "cto", reason: "Release" },
        { store: b.store, now: NOW },
      );
      const cash = await submitWorkRequest(
        { userId: ana },
        { workDate: WED, hours: 3.5, compensation: "cash", reason: "Support" },
        { store: b.store, now: NOW },
      );
      const rej = await submitWorkRequest(
        { userId: jordan },
        { workDate: SUN, hours: 2, compensation: "cto", reason: "Cover" },
        { store: b.store, now: NOW },
      );
      out.push(
        (await decideWorkRequest(BEN, cto.request.id, { decision: "approve" }, { store: b.store }))
          .request.ctoDays,
      );
      out.push(
        (await decideWorkRequest(BEN, cash.request.id, { decision: "approve" }, { store: b.store }))
          .payroll?.classification,
      );
      out.push(
        (
          await decideWorkRequest(
            BEN,
            rej.request.id,
            { decision: "reject", reason: "No need" },
            { store: b.store },
          )
        ).request.status,
      );
      const strip = (ws: Awaited<ReturnType<LeaveRepository["listAllWorkRequests"]>>) =>
        ws
          .map(({ id: _i, createdAt: _c, decidedAt: _d, holidayId: _h, payroll, ...rest }) => ({
            ...rest,
            payroll: payroll && { status: payroll.status },
          }))
          .sort((x, y) => x.workDate.localeCompare(y.workDate) || x.userId.localeCompare(y.userId));
      return {
        out,
        all: strip(await b.repo.listAllWorkRequests()),
        ledger: (await b.compensationLedger()).map((l) => l.delta),
        cto: await b.ctoBalance(ana),
      };
    };
    const pg = await script(await postgres());
    const mem = await script(await memory());
    expect(mem).toEqual(pg);
    expect(pg.out).toEqual([0.75, "regular_holiday", "rejected"]);
  });
});
