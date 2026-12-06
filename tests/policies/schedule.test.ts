import type { PGlite } from "@electric-sql/pglite";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { memoryAccrualStore } from "@/lib/accrual/memory-store";
import { createPostgresAccrualStore } from "@/lib/accrual/postgres-store";
import type { AccrualStore } from "@/lib/accrual/store";
import { runMonthlyAccrual } from "@/lib/accrual/run";
import { isAppError } from "@/lib/api/errors";
import { LEAVE_TYPE_IDS, USER_IDS } from "@/lib/data/mock/fixtures";
import { mockRepository } from "@/lib/data/mock/repository";
import { mockDb, resetMockDb } from "@/lib/data/mock/store";
import { createPostgresRepository } from "@/lib/data/postgres-repository";
import type { LeaveRepository } from "@/lib/data/repositories";
import { toAppError } from "@/lib/db/errors";
import { memoryPolicyStore } from "@/lib/policies/memory-store";
import { createPostgresPolicyStore } from "@/lib/policies/postgres-store";
import { schedulePolicy, withdrawPolicy } from "@/lib/policies/schedule";
import type { PolicyStore } from "@/lib/policies/store";
import { closeAfterEachTest, createTestDb } from "../db/helpers";

/**
 * TASK-039 (US-18 AC1–AC4) — effective-dated policies on BOTH stores, `now` injected. The seed
 * accrued 2026-11, so in "November" the current month is closed and December is the first open
 * month; in "December" (no December run yet) December itself is still open.
 */
const { carla, ana, sam, ben } = USER_IDS;
const { Vacation, Sick, Unpaid } = LEAVE_TYPE_IDS;
const NEW_HIRE = "00000000-0000-4000-8000-000000000301";
const RES = "72000000-0000-4000-8000-000000000001";
const NOV = new Date("2026-11-20T10:00:00Z");
const DEC = new Date("2026-12-05T10:00:00Z");
const HR = { userId: carla, role: "hr_admin" as const };
const MANAGER = { userId: ben, role: "manager" as const };

type Backend = {
  store: PolicyStore;
  repo: LeaveRepository;
  accrual: AccrualStore;
  addNewHire(): Promise<void>;
  /** An accepted resolution for Sam's Vacation with one unapplied recovery month. */
  seedRecovery(period: string, amount: number): Promise<void>;
  recoveryAmounts(): Promise<number[]>;
  ledgerDeltas(userId: string, type: string): Promise<[string, number][]>;
};

let db: PGlite;
const track = closeAfterEachTest(); // B30

async function postgres(): Promise<Backend> {
  const made = await createTestDb();
  db = track(made.db);
  return {
    store: createPostgresPolicyStore(made.sql),
    repo: createPostgresRepository(made.sql),
    accrual: createPostgresAccrualStore(made.sql),
    async addNewHire() {
      await db.query(
        `insert into users (id, name, email, role, manager_id)
         values ($1, 'Nia New', 'nia@leavetrack.test', 'employee', $2)`,
        [NEW_HIRE, ben],
      );
    },
    async seedRecovery(period, amount) {
      await db.query(
        `insert into balance_resolutions
           (id, user_id, leave_type_id, status, deficit_at_proposal, recovery_days_proposed,
            recovery_start_period, recovery_months, unpaid_days_applied, recovery_days_applied,
            respond_by, proposed_by, closed_at)
         values ($1, $2, $3, 'accepted', $4, $4, $5::date, 1, 0, $4, now(), $6, now())`,
        [RES, sam, Vacation, amount, period, carla],
      );
      await db.query(
        `insert into balance_recoveries (resolution_id, period, amount) values ($1, $2::date, $3)`,
        [RES, period, amount],
      );
    },
    async recoveryAmounts() {
      return (
        await db.query<{ a: string }>(
          `select amount::text a from balance_recoveries order by period`,
        )
      ).rows.map((r) => Number(r.a));
    },
    async ledgerDeltas(userId, type) {
      return (
        await db.query<{ k: string; d: string }>(
          `select source_key k, delta::text d from balance_ledger
            where source = 'accrual' and user_id = $1 and leave_type_id = $2 order by source_key`,
          [userId, type],
        )
      ).rows.map((r) => [r.k.split(":")[1]!, Number(r.d)]);
    },
  };
}

async function memory(): Promise<Backend> {
  resetMockDb();
  return {
    store: memoryPolicyStore,
    repo: mockRepository,
    accrual: memoryAccrualStore,
    async addNewHire() {
      mockDb.users.push({
        id: NEW_HIRE,
        name: "Nia New",
        email: "nia@leavetrack.test",
        role: "employee",
        managerId: ben,
        isActive: true,
      });
    },
    async seedRecovery(period, amount) {
      const now = new Date().toISOString();
      mockDb.balanceResolutions.push({
        id: RES,
        userId: sam,
        leaveTypeId: Vacation,
        status: "accepted",
        deficitAtProposal: amount,
        unpaidDaysProposed: 0,
        recoveryDaysProposed: amount,
        recoveryStartPeriod: period,
        recoveryMonths: 1,
        respondBy: now,
        proposalNumber: 1,
        proposedBy: carla,
        proposedAt: now,
        closedAt: now,
        supersedesId: null,
        unpaidDaysApplied: 0,
        recoveryDaysApplied: amount,
        responseReason: null,
        decidedBy: null,
        finalReason: null,
      });
      mockDb.balanceRecoveries.push({
        id: crypto.randomUUID(),
        resolutionId: RES,
        period,
        amount,
        appliedAt: null,
      });
    },
    async recoveryAmounts() {
      return [...mockDb.balanceRecoveries]
        .sort((a, b) => a.period.localeCompare(b.period))
        .map((r) => r.amount);
    },
    async ledgerDeltas(userId, type) {
      return mockDb.balanceLedger
        .filter((e) => e.source === "accrual" && e.userId === userId && e.leaveTypeId === type)
        .sort((a, b) => a.sourceKey.localeCompare(b.sourceKey))
        .map((e) => [e.sourceKey.split(":")[1]!, e.delta]);
    },
  };
}

afterEach(() => resetMockDb());

/** The error as the API would report it (AppError, or a DB error mapped by toAppError). */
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
])("%s store — scheduling policies", (_name, make) => {
  let b: Backend;
  beforeEach(async () => {
    b = await make();
  });
  const schedule = (
    input: Record<string, unknown>,
    now = NOV,
    who: typeof HR | typeof MANAGER = HR,
  ) =>
    schedulePolicy(
      who,
      {
        userId: ana,
        leaveTypeId: Vacation,
        accrualPerMonth: 2,
        effectiveFrom: "2026-12-01",
        ...input,
      },
      { store: b.store, now },
    );

  describe("AC1 — schedule a change or a first policy", () => {
    it("a change for next month is scheduled; this month keeps its rate", async () => {
      const { version, warnings } = await schedule({});
      expect(version).toMatchObject({
        accrualPerMonth: 2,
        effectiveFrom: "2026-12-01",
        createdBy: carla,
      });
      expect(warnings).toEqual([]);
      const row = (await b.repo.listPolicies(NOV)).find((p) => p.id === `${ana}:${Vacation}`)!;
      expect(row.accrualPerMonth).toBe(1.25);
      expect(row.scheduled).toMatchObject({ accrualPerMonth: 2, effectiveFrom: "2026-12-01" });
      // From December on, it is the rate in effect.
      const dec = (await b.repo.listPolicies(DEC)).find((p) => p.id === `${ana}:${Vacation}`)!;
      expect([dec.accrualPerMonth, dec.scheduled]).toEqual([2, null]);
    });

    it("a FIRST policy for an existing employee with none (a new hire)", async () => {
      await b.addNewHire();
      expect((await b.repo.listPolicies(NOV)).some((p) => p.userId === NEW_HIRE)).toBe(false);
      await schedule({ userId: NEW_HIRE, accrualPerMonth: 1.5 });
      const row = (await b.repo.listPolicies(NOV)).find((p) => p.userId === NEW_HIRE)!;
      expect(row).toMatchObject({
        userName: "Nia New",
        leaveType: "Vacation",
        accrualPerMonth: null, // none in effect yet
        scheduled: { accrualPerMonth: 1.5, effectiveFrom: "2026-12-01" },
      });
    });

    it("the current month is REFUSED once accrued (409, suggests next month) and allowed while not", async () => {
      expect((await b.repo.getPolicyCalendar(NOV)).currentMonthAccrued).toBe(true);
      const refused = await failure(schedule({ effectiveFrom: "2026-11-01" }));
      expect(refused).toMatchObject({ code: "CONFLICT", status: 409 });
      expect(refused.message).toMatch(/already been accrued.*next month/);

      expect((await b.repo.getPolicyCalendar(DEC)).currentMonthAccrued).toBe(false);
      const ok = await schedule({ effectiveFrom: "2026-12-01" }, DEC);
      expect(ok.version.effectiveFrom).toBe("2026-12-01");
    });

    it("past months, more than 24 months ahead and a duplicate month are refused", async () => {
      expect(await failure(schedule({ effectiveFrom: "2026-10-01" }))).toMatchObject({
        code: "VALIDATION_ERROR",
      });
      expect(await failure(schedule({ effectiveFrom: "2028-12-01" }))).toMatchObject({
        code: "VALIDATION_ERROR",
      });
      await schedule({});
      const dup = await failure(schedule({ accrualPerMonth: 3 }));
      expect(dup).toMatchObject({ code: "CONFLICT", status: 409 });
      expect(dup.message).toMatch(/already scheduled for that month/);
    });

    it("a rate fits numeric(5,2): negatives, > 999.99 and 3 decimals are refused", async () => {
      for (const accrualPerMonth of [-1, 1000, 1.255]) {
        expect(await failure(schedule({ accrualPerMonth }))).toMatchObject({
          code: "VALIDATION_ERROR",
        });
      }
    });
  });

  describe("AC3 — append-only history with actor and timestamp; withdrawal", () => {
    it("history lists every version newest first, with who set it (baseline = null)", async () => {
      await schedule({ effectiveFrom: "2027-02-01", accrualPerMonth: 3 });
      await schedule({});
      const history = await b.repo.listPolicyVersions(ana, Vacation);
      expect(history.map((h) => [h.effectiveFrom, h.accrualPerMonth, h.createdByName])).toEqual([
        ["2027-02-01", 3, "Carla Diaz"],
        ["2026-12-01", 2, "Carla Diaz"],
        ["2000-01-01", 1.25, null],
      ]);
      expect(Number.isNaN(Date.parse(history[0]!.createdAt))).toBe(false);
    });

    it("a scheduled version can be withdrawn once (stays in history); the month is then free again", async () => {
      const { version } = await schedule({});
      await withdrawPolicy(HR, { versionId: version.id }, { store: b.store });
      expect(
        await failure(withdrawPolicy(HR, { versionId: version.id }, { store: b.store })),
      ).toMatchObject({ code: "CONFLICT" });
      const history = await b.repo.listPolicyVersions(ana, Vacation);
      expect(history[0]).toMatchObject({ withdrawnByName: "Carla Diaz", accrualPerMonth: 2 });
      await schedule({ accrualPerMonth: 1.75 }); // same month, now allowed
      const row = (await b.repo.listPolicies(DEC)).find((p) => p.id === `${ana}:${Vacation}`)!;
      expect(row.accrualPerMonth).toBe(1.75);
    });

    it("an already-accrued version (the baseline) cannot be withdrawn", async () => {
      const baseline = (await b.repo.listPolicyVersions(ana, Vacation)).at(-1)!;
      expect(
        await failure(withdrawPolicy(HR, { versionId: baseline.id }, { store: b.store })),
      ).toMatchObject({ code: "CONFLICT", status: 409 });
    });
  });

  describe("AC4 + security", () => {
    it("an untracked type (Unpaid) is refused with 400", async () => {
      expect(await failure(schedule({ leaveTypeId: Unpaid }))).toMatchObject({
        code: "VALIDATION_ERROR",
        status: 400,
      });
    });

    it("non-HR → 403; HR on their own policy → 403; unknown employee → 404", async () => {
      expect(await failure(schedule({}, NOV, MANAGER))).toMatchObject({ status: 403 });
      expect(await failure(schedule({ userId: carla }))).toMatchObject({ status: 403 });
      expect(
        await failure(schedule({ userId: "00000000-0000-4000-8000-000000000999" })),
      ).toMatchObject({ status: 404 });
    });
  });

  describe("decision 4 — a rate below an agreed recovery deduction warns, never blocks", () => {
    it("warns for unapplied recovery months from the effective month on; amounts unchanged", async () => {
      await b.seedRecovery("2027-01-01", 1);
      const low = await schedule({ userId: sam, accrualPerMonth: 0.5 });
      expect(low.warnings).toEqual([
        expect.objectContaining({
          code: "BELOW_RECOVERY_DEDUCTION",
          period: "2027-01-01",
          amount: 1,
        }),
      ]);
      expect(low.warnings[0]!.message).toMatch(/January 2027.*agreed amount still applies/);
      expect(await b.recoveryAmounts()).toEqual([1]); // TASK-035 amounts never recalculated
      // A month after the recovery, or a rate at/above it → no warning.
      const later = await schedule({
        userId: sam,
        accrualPerMonth: 0.5,
        effectiveFrom: "2027-02-01",
      });
      expect(later.warnings).toEqual([]);
      const enough = await schedule({
        userId: sam,
        accrualPerMonth: 1,
        effectiveFrom: "2027-03-01",
      });
      expect(enough.warnings).toEqual([]);
    });
  });

  describe("AC2 — accrual resolves the rate in effect for each month", () => {
    it("catch-up: Dec at the old rate, Jan and Feb at the new; a later version never changes an accrued month", async () => {
      await schedule({ effectiveFrom: "2027-01-01", accrualPerMonth: 2 });
      await runMonthlyAccrual(
        { store: b.accrual },
        { trigger: "cron", now: new Date("2027-02-10T00:00:00Z") },
      );
      expect(await b.ledgerDeltas(ana, Vacation)).toEqual([
        ["2026-12-01", 1.25],
        ["2027-01-01", 2],
        ["2027-02-01", 2],
      ]);
      expect(await b.ledgerDeltas(ana, Sick)).toEqual([
        ["2026-12-01", 1],
        ["2027-01-01", 1],
        ["2027-02-01", 1],
      ]);
      // January is accrued now: a change into it (or earlier) is refused.
      expect(
        await failure(
          schedule(
            { effectiveFrom: "2027-01-01", accrualPerMonth: 9 },
            new Date("2027-01-15T00:00:00Z"),
          ),
        ),
      ).toMatchObject({ code: "CONFLICT" });
    });
  });
});

describe("postgres only — the database enforces it, not just the app", () => {
  it("UPDATE, DELETE and TRUNCATE of a version are refused (append-only)", async () => {
    await postgres();
    for (const stmt of [
      `update leave_policy_versions set accrual_per_month = 9`,
      `delete from leave_policy_versions`,
      `truncate leave_policy_versions`,
    ]) {
      await expect(db.query(stmt)).rejects.toMatchObject({
        code: "23001",
        constraint: "leave_policy_versions_append_only",
      });
    }
  });

  it("a direct insert into an accrued month, or for Unpaid, is refused by the triggers", async () => {
    await postgres();
    await expect(
      db.query(
        `insert into leave_policy_versions (user_id, leave_type_id, accrual_per_month, effective_from)
         values ($1, $2, 5, '2026-11-01')`,
        [ana, Vacation],
      ),
    ).rejects.toMatchObject({ constraint: "policy_effective_month_already_accrued" });
    await expect(
      db.query(
        `insert into leave_policy_versions (user_id, leave_type_id, accrual_per_month, effective_from)
         values ($1, $2, 5, '2026-12-01')`,
        [ana, Unpaid],
      ),
    ).rejects.toMatchObject({ constraint: "leave_type_must_track_balance" });
  });

  it("a current-month change racing that month's accrual has exactly one consistent outcome", async () => {
    // PGlite serialises transactions (B42): this proves the guard + per-month lock logic.
    const b = await postgres();
    const [scheduled] = await Promise.allSettled([
      schedulePolicy(
        HR,
        { userId: ana, leaveTypeId: Vacation, accrualPerMonth: 3, effectiveFrom: "2026-12-01" },
        { store: b.store, now: DEC },
      ),
      runMonthlyAccrual({ store: b.accrual }, { trigger: "cron", now: DEC }),
    ]);
    const dec = (await b.ledgerDeltas(ana, Vacation)).find(([p]) => p === "2026-12-01")![1];
    if (scheduled.status === "fulfilled") expect(dec).toBe(3);
    else {
      expect(dec).toBe(1.25);
      expect(toAppError(scheduled.reason)?.code).toBe("CONFLICT");
    }
  });
});

describe("parity — memory vs Postgres", () => {
  it("same policies, history and warnings for one script", async () => {
    const script = async (b: Backend) => {
      await b.addNewHire();
      await b.seedRecovery("2027-01-01", 1);
      const run = (input: Record<string, unknown>) =>
        schedulePolicy(
          HR,
          {
            userId: ana,
            leaveTypeId: Vacation,
            accrualPerMonth: 2,
            effectiveFrom: "2026-12-01",
            ...input,
          },
          { store: b.store, now: NOV },
        );
      const w = [
        (await run({})).warnings,
        (await run({ userId: sam, accrualPerMonth: 0.25 })).warnings,
        (await run({ userId: NEW_HIRE, leaveTypeId: Sick, accrualPerMonth: 0.75 })).warnings,
      ];
      const strip = (h: { id: string; createdAt: string; withdrawnAt: string | null }[]) =>
        h.map(({ id: _i, createdAt: _c, withdrawnAt: _w, ...rest }) => rest);
      return {
        w,
        policies: (await b.repo.listPolicies(NOV)).map(({ scheduled, ...rest }) => ({
          ...rest,
          scheduled: scheduled && { ...scheduled, versionId: "x" },
        })),
        history: strip(await b.repo.listPolicyVersions(sam, Vacation)),
        calendar: await b.repo.getPolicyCalendar(NOV),
        stats: (await b.repo.getOrgStats(NOV)).employeeCount,
      };
    };
    const pg = await script(await postgres());
    const mem = await script(await memory());
    expect(mem).toEqual(pg);
    expect(pg.stats).toBe(9); // the new hire has no rate in effect yet
  });
});
