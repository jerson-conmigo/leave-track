import type { PGlite } from "@electric-sql/pglite";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { isAppError } from "@/lib/api/errors";
import { addDays } from "@/lib/data/decimal";
import { LEAVE_TYPE_IDS, USER_IDS } from "@/lib/data/mock/fixtures";
import { mockDb, resetMockDb } from "@/lib/data/mock/store";
import { toAppError } from "@/lib/db/errors";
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
import { memoryWorkRequestStore } from "@/lib/work-requests/memory-store";
import { createPostgresWorkRequestStore } from "@/lib/work-requests/postgres-store";
import { decideWorkRequest, submitWorkRequest } from "@/lib/work-requests/service";
import type { WorkRequestStore } from "@/lib/work-requests/store";
import { closeAfterEachTest, createTestDb } from "../db/helpers";
import { future } from "../support/dates";

/**
 * TASK-059 — CTO integrity hardening (TASK-038 audit M1 + M2), on BOTH stores:
 *  M1  a non-accruing balance (CTO) never goes below zero — not by two approvals that each fit,
 *      not by an HR Admin's approval (no override for CTO, D-6 decided), not by two submissions
 *      racing the balance check; accruing types split the excess into unpaid days (TASK-084).
 *  M2  every compensation ledger row is linked to its work request (and, in Postgres, the
 *      database refuses a credit that doesn't match an approved CTO request — see the
 *      "postgres only" block).
 * PGlite runs one transaction at a time: these prove the rules and sequential race outcomes;
 * true lock contention is verified on real Postgres in TASK-042 (AC6).
 */
const { ana, ben, carla } = USER_IDS;
const { CTO, Vacation } = LEAVE_TYPE_IDS;
const NOW = new Date("2027-03-20T10:00:00Z");
const SAT = "2027-03-13";
const notifier: Notifier = {
  leaveRequestSubmitted: vi.fn().mockResolvedValue(undefined),
  leaveRequestDecided: vi.fn().mockResolvedValue(undefined),
};

type Backend = {
  work: WorkRequestStore;
  submitStore: SubmitStore;
  decideStore: DecideStore;
  cancelStore: CancelStore;
  balance(userId: string, typeId: string): Promise<number>;
  status(requestId: string): Promise<string>;
  ledgerCount(): Promise<number>;
  compensationLinks(): Promise<{ key: string; workRequestId: string | null }[]>;
  reconciled(): Promise<boolean>;
};

let db: PGlite;
const track = closeAfterEachTest();

async function postgres(): Promise<Backend> {
  const made = await createTestDb();
  db = track(made.db);
  return {
    work: createPostgresWorkRequestStore(made.sql),
    submitStore: createPostgresSubmitStore(made.sql),
    decideStore: createPostgresDecideStore(made.sql),
    cancelStore: createPostgresCancelStore(made.sql),
    async balance(userId, typeId) {
      const r = await db.query<{ b: string }>(
        `select balance::text b from leave_balances where user_id = $1 and leave_type_id = $2`,
        [userId, typeId],
      );
      return r.rows[0] ? Number(r.rows[0].b) : 0;
    },
    async status(id) {
      return (
        await db.query<{ s: string }>(`select status::text s from leave_requests where id = $1`, [
          id,
        ])
      ).rows[0]!.s;
    },
    async ledgerCount() {
      return (await db.query<{ n: number }>(`select count(*)::int n from balance_ledger`)).rows[0]!
        .n;
    },
    async compensationLinks() {
      return (
        await db.query<{ k: string; w: string | null }>(
          `select source_key k, work_request_id w from balance_ledger
            where source = 'compensation' order by source_key`,
        )
      ).rows.map((r) => ({ key: r.k, workRequestId: r.w }));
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
    work: memoryWorkRequestStore,
    submitStore: memorySubmitStore,
    decideStore: memoryDecideStore,
    cancelStore: memoryCancelStore,
    async balance(userId, typeId) {
      return (
        mockDb.leaveBalances.find((b) => b.userId === userId && b.leaveTypeId === typeId)
          ?.balance ?? 0
      );
    },
    async status(id) {
      return mockDb.leaveRequests.find((r) => r.id === id)!.status;
    },
    async ledgerCount() {
      return mockDb.balanceLedger.length;
    },
    async compensationLinks() {
      return mockDb.balanceLedger
        .filter((e) => e.source === "compensation")
        .map((e) => ({ key: e.sourceKey, workRequestId: e.workRequestId }))
        .sort((a, b) => a.key.localeCompare(b.key));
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
])("%s store — CTO integrity (TASK-059)", (_name, make) => {
  let b: Backend;
  beforeEach(async () => {
    b = await make();
  });

  /** Credit `userId` with hours ÷ 8 CTO days through the real flow (submit → approve). */
  async function credit(userId: string, hours: number, approver: string) {
    const { request } = await submitWorkRequest(
      { userId },
      { workDate: SAT, hours, compensation: "cto", reason: "Release weekend" },
      { store: b.work, now: NOW },
    );
    await decideWorkRequest(
      { userId: approver },
      request.id,
      { decision: "approve" },
      {
        store: b.work,
      },
    );
    return request.id;
  }
  const leave = (userId: string, start: string, end: string, typeId: string = CTO) =>
    submitLeaveRequest(
      { userId },
      { leaveTypeId: typeId, startDate: future(start), endDate: future(end), reason: "Time off" },
      { store: b.submitStore, notifier },
    );
  /** A pending request written straight through the store — WITHOUT the submission floor — to
   *  set up an over-committed state (as a race between check and insert used to allow). */
  const pendingUnchecked = async (userId: string, start: string, end: string, days: number) =>
    (await b.submitStore.insertRequestWithAudit({
      userId,
      leaveTypeId: CTO,
      startDate: future(start),
      endDate: future(end),
      reason: "Time off",
      days,
      dayCountRule: "business",
    }))!;
  const roleOf = (userId: string): "hr_admin" | "manager" =>
    userId === carla ? "hr_admin" : "manager";
  const approve = (approver: string, id: string) =>
    decideLeaveRequest(
      { userId: approver, role: roleOf(approver) },
      id,
      { decision: "approve" },
      {
        store: b.decideStore,
        notifier,
      },
    );

  it("AC1/AC3: two CTO requests that each fit but together don't — the second approval is refused, nothing written, it stays pending", async () => {
    await credit(ana, 16, ben); // 2 CTO days
    const first = await pendingUnchecked(ana, "2027-03-01", "2027-03-02", 2);
    const second = await pendingUnchecked(ana, "2027-03-08", "2027-03-09", 2);
    await approve(ben, first.id);
    expect(await b.balance(ana, CTO)).toBe(0);
    const ledgerBefore = await b.ledgerCount();

    expect(await failure(approve(ben, second.id))).toEqual({
      code: "CONFLICT",
      status: 409,
      message:
        "Ana Reyes has 0 days of CTO available; this request needs 2 days. CTO can't go below zero, so the request stays pending — you can reject it, or Ana Reyes can withdraw it and submit a shorter one.",
    });
    expect(await b.status(second.id)).toBe("pending");
    expect(await b.balance(ana, CTO)).toBe(0);
    expect(await b.ledgerCount()).toBe(ledgerBefore);
    // The manager can still reject it (D3).
    await decideLeaveRequest(
      { userId: ben, role: "manager" },
      second.id,
      { decision: "reject", reason: "Not enough CTO" },
      { store: b.decideStore, notifier },
    );
    expect(await b.status(second.id)).toBe("rejected");
    expect(await b.reconciled()).toBe(true);
  });

  it("AC1: with no CTO balance at all, approval is refused (no balance row means 0)", async () => {
    const req = await pendingUnchecked(ana, "2027-03-01", "2027-03-01", 1);
    expect(await failure(approve(ben, req.id))).toMatchObject({
      status: 409,
      message: expect.stringContaining("has 0 days of CTO available; this request needs 1 day."),
    });
    expect(await b.status(req.id)).toBe("pending");
    expect(await b.balance(ana, CTO)).toBe(0);
  });

  it("AC2: an HR Admin's approval can't overdraw CTO either (no override for non-accruing types)", async () => {
    await credit(ben, 8, carla); // Ben (manager) → decided by Carla (HR Admin): 1 CTO day
    const req = await pendingUnchecked(ben, "2027-03-01", "2027-03-02", 2);
    expect(await failure(approve(carla, req.id))).toMatchObject({
      status: 409,
      message: expect.stringContaining(
        "Ben Ortiz has 1 day of CTO available; this request needs 2 days.",
      ),
    });
    expect(await b.balance(ben, CTO)).toBe(1);
    expect(await b.status(req.id)).toBe("pending");
  });

  it("AC2 (TASK-084): accruing types never go below zero — the excess is unpaid", async () => {
    const { request } = await leave(ana, "2027-04-05", "2027-04-30", Vacation); // 20 working days
    expect(request.unpaidDays).toBeGreaterThan(0);
    await approve(ben, request.id);
    // Ana held 11 of her 11.25 in a pending request: only 0.25 was payable, the rest is unpaid.
    expect(request.unpaidDays).toBe(19.75);
    expect(await b.balance(ana, Vacation)).toBe(11);
  });

  it("AC1/AC3: two CTO submissions racing the balance check — exactly one is accepted", async () => {
    await credit(ana, 16, ben); // 2 CTO days
    // Both pre-checks read "2 available" before either insert; the in-transaction re-check
    // (under the balance row lock in Postgres) refuses the second.
    const results = await Promise.allSettled([
      leave(ana, "2027-03-01", "2027-03-02"),
      leave(ana, "2027-03-08", "2027-03-09"),
    ]);
    expect(results.filter((r) => r.status === "fulfilled")).toHaveLength(1);
    const rejected = results.find((r) => r.status === "rejected") as PromiseRejectedResult;
    expect(await failure(Promise.reject(rejected.reason))).toEqual({
      code: "VALIDATION_ERROR",
      status: 400,
      message:
        "You're requesting 2 days but have 0 days of CTO available. CTO can't go below zero.",
    });
  });

  it("AC1: spend, cancel and spend again never goes below zero, and balances = ledger", async () => {
    await credit(ana, 12, ben); // 1.5 CTO days
    const { request } = await leave(ana, "2027-03-01", "2027-03-01");
    await approve(ben, request.id);
    expect(await b.balance(ana, CTO)).toBe(0.5);
    await cancelLeaveRequest({ userId: ana }, request.id, { store: b.cancelStore });
    expect(await b.balance(ana, CTO)).toBe(1.5);
    expect((await failure(leave(ana, "2027-03-08", "2027-03-09"))).status).toBe(400);
    expect(await b.reconciled()).toBe(true);
  });

  it("AC4: the CTO credit is linked to its work request", async () => {
    const id = await credit(ana, 8, ben);
    expect(await b.compensationLinks()).toEqual([{ key: `compensation:${id}`, workRequestId: id }]);
  });
});

describe("memory only — the ledger mirror refuses invalid credits (AC5 parity)", () => {
  it("unknown, unapproved or mismatched credits are refused with the database's constraint names", async () => {
    const { appendLedger } = await import("@/lib/data/mock/store");
    resetMockDb();
    const entry = (key: string, delta = 1) => ({
      userId: ana,
      leaveTypeId: CTO,
      delta,
      balanceAfter: delta,
      source: "compensation" as const,
      sourceKey: key,
      leaveRequestId: null,
      actorId: null,
      occurredAt: NOW.toISOString(),
    });
    expect(() => appendLedger(entry("compensation:no-such-request"))).toThrow(
      expect.objectContaining({ constraint: "balance_ledger_compensation_valid" }),
    );
    expect(() => appendLedger(entry("other-key"))).toThrow(
      expect.objectContaining({ constraint: "balance_ledger_compensation_linked" }),
    );
  });
});

describe("postgres only — the database enforces it (application checks bypassed)", () => {
  const W = {
    approved: "7000000a-0000-4000-8000-0000000000ab", // hex letters: see the duplicate-link test
    pending: "70000000-0000-4000-8000-000000000002",
    cash: "70000000-0000-4000-8000-000000000003",
  };

  beforeEach(async () => {
    await postgres();
    // Work requests written directly (no service): an approved CTO request NOT yet credited,
    // a pending CTO request and an approved cash request — all Ana's, decided by Ben.
    await db.query(
      `insert into work_requests
         (id, user_id, work_date, classification, hours, compensation, reason, status,
          decided_by, decided_at, cto_days)
       values ($1, $4, '2027-03-13', 'rest_day', 8, 'cto',  'Release', 'approved', $5, now(), 1),
              ($2, $4, '2027-03-14', 'rest_day', 8, 'cto',  'Release', 'pending',  null, null, null),
              ($3, $4, '2027-03-06', 'rest_day', 8, 'cash', 'Release', 'approved', $5, now(), null)`,
      [W.approved, W.pending, W.cash, ana, ben],
    );
  });

  const credit = (key: string, opts: { user?: string; type?: string; delta?: number } = {}) =>
    db.query(
      `insert into balance_ledger (user_id, leave_type_id, delta, balance_after, source, source_key)
       values ($1, $2, $3, $3, 'compensation', $4)`,
      [opts.user ?? ana, opts.type ?? CTO, opts.delta ?? 1, key],
    );
  const invalid = { code: "23514", constraint: "balance_ledger_compensation_valid" };

  it("AC5: refuses a credit for a pending request, a cash request, another employee, a wrong amount or an accruing type", async () => {
    await expect(credit(`compensation:${W.pending}`)).rejects.toMatchObject(invalid);
    await expect(credit(`compensation:${W.cash}`)).rejects.toMatchObject(invalid);
    await expect(credit(`compensation:${W.approved}`, { user: ben })).rejects.toMatchObject(
      invalid,
    );
    await expect(credit(`compensation:${W.approved}`, { delta: 2 })).rejects.toMatchObject(invalid);
    await expect(credit(`compensation:${W.approved}`, { type: Vacation })).rejects.toMatchObject(
      invalid,
    );
  });

  it("AC4/AC5: refuses an unlinkable credit (malformed key, unknown request) and a second credit for the same request", async () => {
    await expect(credit("compensation:not-a-uuid")).rejects.toMatchObject({ code: "22P02" });
    await expect(credit("compensation:70000000-0000-4000-8000-0000000000ff")).rejects.toMatchObject(
      { code: "23503" },
    );
    await credit(`compensation:${W.approved}`); // the one valid credit
    // Same request, different spelling of the key (the uuid cast normalises it).
    await expect(credit(`compensation:${W.approved.toUpperCase()}`)).rejects.toMatchObject({
      code: "23505",
      constraint: "balance_ledger_compensation_once",
    });
    const rows = (
      await db.query<{ w: string }>(
        `select work_request_id w from balance_ledger where source = 'compensation'`,
      )
    ).rows;
    expect(rows).toEqual([{ w: W.approved }]);
  });

  it("AC1: the floor trigger refuses a negative CTO balance from any writer; accruing types can't go negative either", async () => {
    const floor = { code: "23514", constraint: "leave_balances_non_accruing_floor" };
    await db.query(
      `insert into leave_balances (user_id, leave_type_id, balance) values ($1, $2, 1)`,
      [ana, CTO],
    );
    await expect(
      db.query(
        `update leave_balances set balance = -0.5 where user_id = $1 and leave_type_id = $2`,
        [ana, CTO],
      ),
    ).rejects.toMatchObject(floor);
    // The accruing types' approval upsert, pointed at CTO, is refused too.
    await expect(
      db.query(
        `insert into leave_balances (user_id, leave_type_id, balance) values ($1, $2, 0 - 5)
         on conflict (user_id, leave_type_id) do update set balance = leave_balances.balance - 5`,
        [ana, CTO],
      ),
    ).rejects.toMatchObject(floor);
    expect(
      (
        await db.query<{ b: string }>(
          `select balance::text b from leave_balances where user_id = $1 and leave_type_id = $2`,
          [ana, CTO],
        )
      ).rows[0]!.b,
    ).toBe("1.00");
    // TASK-084: no accruing balance goes below zero either.
    await expect(
      db.query(`update leave_balances set balance = -3 where user_id = $1 and leave_type_id = $2`, [
        ana,
        Vacation,
      ]),
    ).rejects.toMatchObject({ code: "23514", constraint: "leave_balances_non_negative" });
  });
});
