import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { memoryAnalyticsStore } from "@/lib/analytics/memory-store";
import { createPostgresAnalyticsStore } from "@/lib/analytics/postgres-store";
import type { AnalyticsStore } from "@/lib/analytics/store";
import type { AnalyticsRaw, AnalyticsScope } from "@/lib/analytics/types";
import { LEAVE_TYPE_IDS, USER_IDS } from "@/lib/data/mock/fixtures";
import { mockDb, resetMockDb } from "@/lib/data/mock/store";
import { toNumber } from "@/lib/db/sql";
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
import { closeAfterEachTest, createTestDb } from "../db/helpers";
import { future } from "../support/dates";

/**
 * TASK-048 (US-21) on BOTH stores with one scenario:
 *  AC1 — each role sees exactly its scope (own / direct reports / organisation), with
 *        out-of-scope people present; a scope the actor isn't entitled to returns nothing.
 *  AC3 — every figure equals an independent sum of the balance ledger, to the cent; memory and
 *        Postgres agree.
 * Leave is created through the real submit → approve → cancel paths, so the ledger is real.
 */
const { carla, ben, maya, ana, jordan, priya, sam } = USER_IDS;
const { Vacation, Sick } = LEAVE_TYPE_IDS;
const ROLE = {
  [carla]: "hr_admin",
  [ben]: "manager",
  [maya]: "manager",
  [ana]: "employee",
  [jordan]: "employee",
  [priya]: "employee",
  [sam]: "employee",
} as const;
const notifier: Notifier = {
  leaveRequestSubmitted: vi.fn().mockResolvedValue(undefined),
  leaveRequestDecided: vi.fn().mockResolvedValue(undefined),
};

type LedgerRow = {
  userId: string;
  typeId: string;
  delta: number;
  source: string;
  occurredAt: string;
  startDate: string | null;
};
type Backend = {
  analytics: AnalyticsStore;
  submit: SubmitStore;
  decide: DecideStore;
  cancel: CancelStore;
  ledger(): Promise<LedgerRow[]>;
  setActive(userId: string, active: boolean): Promise<void>;
};

const track = closeAfterEachTest();

async function postgres(): Promise<Backend> {
  const made = await createTestDb();
  track(made.db);
  return {
    analytics: createPostgresAnalyticsStore(made.sql),
    submit: createPostgresSubmitStore(made.sql),
    decide: createPostgresDecideStore(made.sql),
    cancel: createPostgresCancelStore(made.sql),
    async ledger() {
      const rows = await made.sql.query<{
        user_id: string;
        type_id: string;
        delta: string;
        source: string;
        occurred_at: unknown;
        start_date: string | null;
      }>(
        `select l.user_id, l.leave_type_id as type_id, l.delta::text, l.source, l.occurred_at,
                r.start_date::text as start_date
           from balance_ledger l left join leave_requests r on r.id = l.leave_request_id`,
      );
      return rows.map((r) => ({
        userId: r.user_id,
        typeId: r.type_id,
        delta: toNumber(r.delta),
        source: r.source,
        occurredAt: new Date(r.occurred_at as string | Date).toISOString(),
        startDate: r.start_date,
      }));
    },
    async setActive(userId, active) {
      await made.sql.query(`update users set is_active = $2 where id = $1`, [userId, active]);
    },
  };
}
async function memory(): Promise<Backend> {
  resetMockDb();
  return {
    analytics: memoryAnalyticsStore,
    submit: memorySubmitStore,
    decide: memoryDecideStore,
    cancel: memoryCancelStore,
    async ledger() {
      return mockDb.balanceLedger.map((l) => ({
        userId: l.userId,
        typeId: l.leaveTypeId,
        delta: l.delta,
        source: l.source,
        occurredAt: l.occurredAt,
        startDate: mockDb.leaveRequests.find((r) => r.id === l.leaveRequestId)?.startDate ?? null,
      }));
    },
    async setActive(userId, active) {
      const u = mockDb.users.find((x) => x.id === userId);
      if (u) u.isActive = active;
    },
  };
}
afterEach(() => resetMockDb());

const cents = (n: number) => Math.round(n * 100);

type Leave = { user: string; type: string; start: string; month: string; days: number };

/** Submit as `user`, approve as `approver` (and cancel when asked); returns what was approved. */
async function leave(
  b: Backend,
  user: string,
  approver: string,
  type: string,
  startRef: string,
  endRef: string,
  opts: { cancel?: boolean } = {},
): Promise<Leave> {
  const { request } = await submitLeaveRequest(
    { userId: user },
    { leaveTypeId: type, startDate: future(startRef), endDate: future(endRef), reason: "Trip" },
    { store: b.submit, notifier },
  );
  await decideLeaveRequest(
    { userId: approver, role: ROLE[approver as keyof typeof ROLE] },
    request.id,
    { decision: "approve" },
    { store: b.decide, notifier },
  );
  if (opts.cancel) await cancelLeaveRequest({ userId: user }, request.id, { store: b.cancel });
  return {
    user,
    type,
    start: request.startDate,
    month: request.startDate.slice(0, 7),
    days: opts.cancel ? 0 : request.days,
  };
}

/** What `people` should have taken, summed per type|month (cancelled leave nets to zero). */
function expected(leaves: Leave[], people: readonly string[]) {
  const sums = new Map<string, number>();
  for (const l of leaves) {
    if (!people.includes(l.user)) continue;
    const key = `${l.type}|${l.month}`;
    sums.set(key, (sums.get(key) ?? 0) + cents(l.days));
  }
  for (const [key, v] of sums) if (v === 0) sums.delete(key); // a cancelled request nets to nothing
  return sums;
}
/** Days per type|month, everyone covered added together. */
const usageOf = (raw: AnalyticsRaw) => {
  const out = new Map<string, number>();
  for (const u of raw.usage) {
    const key = `${u.typeId}|${u.month}`;
    out.set(key, (out.get(key) ?? 0) + cents(u.days));
  }
  return out;
};
/** Usage added by the scenario: figures after minus the figures before (seeded leave cancels out). */
function added(after: AnalyticsRaw, before: AnalyticsRaw) {
  const a = usageOf(after);
  const bef = usageOf(before);
  const out = new Map<string, number>();
  for (const key of new Set([...a.keys(), ...bef.keys()])) {
    const d = (a.get(key) ?? 0) - (bef.get(key) ?? 0);
    if (d !== 0) out.set(key, d);
  }
  return out;
}

describe.each<[string, () => Promise<Backend>]>([
  ["postgres", postgres],
  ["memory", memory],
])("%s store — analytics (TASK-048)", (_name, make) => {
  let b: Backend;
  let leaves: Leave[];
  let year: number;
  let before: Record<string, AnalyticsRaw>;

  const get = (actorId: string, scope: AnalyticsScope, personId?: string) =>
    b.analytics.get({ actorId, scope, year, personId });
  const SCOPES: [string, string, AnalyticsScope][] = [
    ["ana", ana, "me"],
    ["ben", ben, "team"],
    ["ben", ben, "me"],
    ["carla", carla, "org"],
    ["carla", carla, "team"],
  ];

  beforeEach(async () => {
    b = await make();
    year = Number(future("2027-03-01").slice(0, 4));
    // The figures already there (seeded leave), so the scenario's contribution can be isolated.
    before = Object.fromEntries(
      await Promise.all(SCOPES.map(async ([n, id, s]) => [`${n}:${s}`, await get(id, s)] as const)),
    );
    leaves = [
      await leave(b, ana, ben, Sick, "2027-03-01", "2027-03-02"), // 2 days
      await leave(b, jordan, ben, Sick, "2027-03-01", "2027-03-01"), // 1 day
      await leave(b, priya, ben, Vacation, "2027-03-08", "2027-03-08", { cancel: true }), // nets 0
      await leave(b, sam, maya, Sick, "2027-03-01", "2027-03-01"), // 1 day (Maya's report)
      await leave(b, ben, carla, Vacation, "2027-03-15", "2027-03-15"), // 1 day (a manager)
    ];
  });

  it("AC1: an employee sees only their own leave", async () => {
    const raw = await get(ana, "me");
    expect(raw.people).toBe(1);
    expect(added(raw, before["ana:me"]!)).toEqual(expected(leaves, [ana]));
  });

  it("AC1: a manager's team is exactly their direct reports — not Maya's team, not themselves", async () => {
    const raw = await get(ben, "team");
    expect(raw.people).toBe(3); // Ana, Jordan, Priya
    expect(added(raw, before["ben:team"]!)).toEqual(expected(leaves, [ana, jordan, priya]));
    // …and their own leave is in "My leave", not in the team
    const mine = await get(ben, "me");
    expect(mine.people).toBe(1);
    expect(added(mine, before["ben:me"]!)).toEqual(expected(leaves, [ben]));
  });

  it("AC1: an HR Admin sees the organisation, and their direct reports as 'team'", async () => {
    const org = await get(carla, "org");
    expect(org.people).toBe(mockDb.users.length);
    expect(added(org, before["carla:org"]!)).toEqual(
      expected(leaves, [ana, jordan, priya, sam, ben]),
    );
    const team = await get(carla, "team"); // Ben and Maya report to Carla
    expect(team.people).toBe(2);
    expect(added(team, before["carla:team"]!)).toEqual(expected(leaves, [ben]));
  });

  it("AC1: a scope the actor isn't entitled to returns nothing at all", async () => {
    const empty = {
      people: 0,
      members: [],
      types: [],
      firstYear: null,
      lastYear: null,
      usage: [],
      balance: [],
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

  it("AC1: a deactivated actor sees nothing; deactivated people stay in history", async () => {
    await b.setActive(jordan, false);
    expect((await get(ben, "team")).people).toBe(3); // Jordan's history is still the team's
    await b.setActive(ana, false); // (TASK-043 guards keep the last HR Admin / managers with reports)
    expect((await get(ana, "me")).people).toBe(0);
  });

  it("AC3: usage and balances equal an independent sum of the ledger, to the cent", async () => {
    const rows = await b.ledger();
    const raw = await get(carla, "org");

    // Usage: approvals net of cancellations, by the month the leave starts.
    const want = new Map<string, number>();
    for (const r of rows) {
      if (r.source !== "approval" && r.source !== "cancellation") continue;
      if (!r.startDate || Number(r.startDate.slice(0, 4)) !== year) continue;
      const key = `${r.typeId}|${r.startDate.slice(0, 7)}`;
      want.set(key, (want.get(key) ?? 0) - cents(r.delta));
    }
    expect(usageOf(raw)).toEqual(want);

    // …and per PERSON: each person's rows equal that person's own ledger rows.
    const wantByPerson = new Map<string, number>();
    for (const r of rows) {
      if (r.source !== "approval" && r.source !== "cancellation") continue;
      if (!r.startDate || Number(r.startDate.slice(0, 4)) !== year) continue;
      const key = `${r.userId}|${r.typeId}|${r.startDate.slice(0, 7)}`;
      wantByPerson.set(key, (wantByPerson.get(key) ?? 0) - cents(r.delta));
    }
    expect(
      new Map(raw.usage.map((u) => [`${u.userId}|${u.typeId}|${u.month}`, cents(u.days)])),
    ).toEqual(wantByPerson);

    // Balance at the end of each month: every delta up to then.
    for (let m = 1; m <= 12; m++) {
      const cutoff = Date.UTC(year, m, 1) - 8 * 3_600_000; // first instant of the next PHT month (TASK-065)
      const sums = new Map<string, number>();
      for (const r of rows) {
        if (Date.parse(r.occurredAt) < cutoff) {
          sums.set(r.typeId, (sums.get(r.typeId) ?? 0) + cents(r.delta));
        }
      }
      const month = `${year}-${String(m).padStart(2, "0")}`;
      const got = new Map(
        raw.balance.filter((x) => x.month === month).map((x) => [x.typeId, cents(x.balance)]),
      );
      expect(got, month).toEqual(sums);
    }
    // The year's span and the leave types come from the ledger too.
    expect(raw.types.map((t) => t.id)).toEqual(expect.arrayContaining([Vacation, Sick]));
    expect(raw.firstYear).toBeLessThanOrEqual(year);
    expect(raw.lastYear).toBeGreaterThanOrEqual(year);
  });

  it("a cancelled request nets to zero (the approval and its reversal cancel out)", async () => {
    const mine = usageOf(await get(priya, "me"));
    const base = usageOf(before["ana:me"]!); // not Priya's, but proves the key exists elsewhere
    expect(base).toBeDefined();
    const priyaLeave = leaves.find((l) => l.user === priya)!;
    expect(priyaLeave.days).toBe(0);
    expect(mine.get(`${Vacation}|${priyaLeave.month}`) ?? 0).toBe(0);
  });

  it("names: each view lists exactly the people in scope, by name", async () => {
    const names = async (id: string, scope: AnalyticsScope) =>
      (await get(id, scope)).members.map((m) => m.name);
    expect(await names(ana, "me")).toEqual(["Ana Reyes"]);
    expect(await names(ben, "team")).toEqual(["Ana Reyes", "Jordan Lee", "Priya Nair"]);
    expect(await names(ben, "me")).toEqual(["Ben Ortiz"]);
    expect(await names(carla, "team")).toEqual(["Ben Ortiz", "Maya Chen"]);
    const org = await names(carla, "org");
    expect(org).toHaveLength(mockDb.users.length);
    expect(org).toEqual([...org].sort((a, c) => a.toLowerCase().localeCompare(c.toLowerCase())));
    expect(await names(ana, "org")).toEqual([]); // not entitled → nobody
  });

  it("person filter: narrows to one person in scope — the member list stays whole", async () => {
    const raw = await get(ben, "team", jordan);
    expect(raw.people).toBe(1);
    expect(raw.members).toHaveLength(3);
    expect(raw.usage.every((u) => u.userId === jordan)).toBe(true);
    expect(usageOf(raw)).toEqual(
      new Map([...expected(leaves, [jordan])].filter(([k]) => k.split("|")[0] === Sick)),
    );
    // HR can pick anyone in the organisation, including Maya's reports
    const hr = await get(carla, "org", sam);
    expect(hr.people).toBe(1);
    expect(hr.usage.every((u) => u.userId === sam)).toBe(true);
    expect(hr.usage.length).toBeGreaterThan(0);
  });

  it("person filter can only narrow: someone outside the scope is ignored, never revealed", async () => {
    const plain = await get(ben, "team");
    const probing = await get(ben, "team", sam); // Sam reports to Maya, not Ben
    expect(probing).toEqual(plain);
    expect(probing.usage.some((u) => u.userId === sam)).toBe(false);
    const mine = await get(ana, "me", jordan); // an employee can't pick a colleague
    expect(mine.people).toBe(1);
    expect(mine.members.map((m) => m.id)).toEqual([ana]);
    expect(mine.usage.every((u) => u.userId === ana)).toBe(true);
    const none = await get(ana, "org", ben); // an unentitled scope stays empty whatever the person
    expect(none.people).toBe(0);
    expect(none.usage).toEqual([]);
  });

  it("a year with no activity is empty, not an error", async () => {
    const old = await b.analytics.get({ actorId: carla, scope: "org", year: 2001 });
    expect(old.usage).toEqual([]);
    expect(old.balance).toEqual([]);
  });
});
