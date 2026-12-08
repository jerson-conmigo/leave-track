import type { PGlite } from "@electric-sql/pglite";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { LEAVE_TYPE_IDS, USER_IDS } from "@/lib/data/mock/fixtures";
import { mockRepository } from "@/lib/data/mock/repository";
import { mockDb, resetMockDb } from "@/lib/data/mock/store";
import { createPostgresRepository } from "@/lib/data/postgres-repository";
import type { LeaveRepository } from "@/lib/data/repositories";
import { cancelLeaveRequest } from "@/lib/leave-requests/cancel";
import { decideLeaveRequest } from "@/lib/leave-requests/decide";
import { memoryCancelStore, memoryDecideStore } from "@/lib/leave-requests/memory-store";
import type { Notifier } from "@/lib/leave-requests/notifier";
import {
  createPostgresCancelStore,
  createPostgresDecideStore,
} from "@/lib/leave-requests/postgres-store";
import type { CancelStore, DecideStore } from "@/lib/leave-requests/store";
import { runResolutionExpiry } from "@/lib/resolutions/expire";
import { memoryResolutionStore } from "@/lib/resolutions/memory-store";
import { createPostgresResolutionStore } from "@/lib/resolutions/postgres-store";
import { proposeResolution } from "@/lib/resolutions/propose";
import { acceptResolution, declineResolution } from "@/lib/resolutions/respond";
import type { ResolutionEventView } from "@/lib/resolutions/types";
import type { ResolutionStore } from "@/lib/resolutions/store";
import { earliestRecoveryStart } from "@/lib/resolutions/validation";
import { phtToday } from "@/lib/time";
import { closeAfterEachTest, createTestDb } from "../db/helpers";

/**
 * TASK-036 — the read side of negative-balance resolutions, on BOTH repositories, driven by the
 * real services (approve → propose → respond/expire): the employee's recovery schedule (US-12
 * AC3), the overdrawn-approval annotation and the HR audit's resolution events (AC2).
 * Sam's Vacation goes to −1.25 when Maya approves his 5-day request (3.75 available).
 */
const { sam, maya, carla, ana } = USER_IDS;
const { Vacation } = LEAVE_TYPE_IDS;
const SAM_VACATION = "20000000-0000-4000-8000-000000000007";
const HR = { userId: carla, role: "hr_admin" as const, name: "Carla Diaz" };
const SAM = { userId: sam, role: "employee" as const, name: "Sam" };
const start = earliestRecoveryStart(new Date());

type Backend = {
  repo: LeaveRepository;
  store: ResolutionStore;
  decide: DecideStore;
  cancel: CancelStore;
  expireNow(id: string): Promise<void>;
};

let db: PGlite;
const track = closeAfterEachTest(); // B30

async function postgres(): Promise<Backend> {
  const made = await createTestDb();
  db = track(made.db);
  return {
    repo: createPostgresRepository(made.sql),
    store: createPostgresResolutionStore(made.sql),
    decide: createPostgresDecideStore(made.sql),
    cancel: createPostgresCancelStore(made.sql),
    async expireNow(id) {
      await db.query(
        `update balance_resolutions set respond_by = now() - interval '1 minute' where id = $1`,
        [id],
      );
    },
  };
}

async function memory(): Promise<Backend> {
  resetMockDb();
  return {
    repo: mockRepository,
    store: memoryResolutionStore,
    decide: memoryDecideStore,
    cancel: memoryCancelStore,
    async expireNow(id) {
      mockDb.balanceResolutions.find((r) => r.id === id)!.respondBy = new Date(
        Date.now() - 60_000,
      ).toISOString();
    },
  };
}

const notifier: Notifier = {
  leaveRequestSubmitted: vi.fn().mockResolvedValue(undefined),
  leaveRequestDecided: vi.fn().mockResolvedValue(undefined),
};
afterEach(() => resetMockDb());

/**
 * Events written in the same millisecond (memory) or transaction (Postgres) share occurred_at,
 * and the id tie-break is a random uuid — so tests look an event up by action, not position.
 */
const byAction = (events: ResolutionEventView[], action: string) =>
  events.find((e) => e.action === action);

/** Store-independent shape: drop generated ids and timestamps; order by action. */
const stable = (events: ResolutionEventView[]) =>
  events
    .map(({ id: _i, resolutionId: _r, occurredAt: _o, ...rest }) => rest)
    .sort((a, b) => a.action.localeCompare(b.action));

describe.each<[string, () => Promise<Backend>]>([
  ["postgres", postgres],
  ["memory", memory],
])("%s repository — resolution visibility", (_name, make) => {
  let b: Backend;
  beforeEach(async () => {
    b = await make();
    await decideLeaveRequest(
      { userId: maya, role: "manager" },
      SAM_VACATION,
      { decision: "approve" },
      { store: b.decide, notifier },
    );
  });
  const propose = async () =>
    (
      await proposeResolution(
        HR,
        {
          userId: sam,
          leaveTypeId: Vacation,
          unpaidDays: 0.25,
          recoveryDays: 1,
          recoveryStartPeriod: start,
          recoveryMonths: 1,
        },
        { store: b.store },
      )
    ).resolution;

  it("AC1: after accepting, the employee's schedule lists the upcoming deduction (own rows only)", async () => {
    const r = await propose();
    expect(await b.repo.getMyRecoverySchedule(sam)).toEqual([]); // proposals have no schedule
    await acceptResolution(SAM, r.id, { store: b.store });
    expect(await b.repo.getMyRecoverySchedule(sam)).toEqual([
      { resolutionId: r.id, leaveType: "Vacation", period: start, amount: 1, appliedAt: null },
    ]);
    expect(await b.repo.getMyRecoverySchedule(ana)).toEqual([]); // scope
  });

  it("the overdrawing approval is flagged for its owner only, and drops once cancelled", async () => {
    expect(await b.repo.listOverdrawnRequestIds(sam)).toEqual([SAM_VACATION]);
    expect(await b.repo.listOverdrawnRequestIds(ana)).toEqual([]); // scope
    await cancelLeaveRequest({ userId: sam }, SAM_VACATION, { store: b.cancel });
    expect(await b.repo.listOverdrawnRequestIds(sam)).toEqual([]);
  });

  it("AC2: events show the actor, applied amounts and balance change, newest first", async () => {
    const r = await propose();
    await acceptResolution(SAM, r.id, { store: b.store });
    const events = await b.repo.listResolutionEvents({});
    expect(events.map((e) => e.occurredAt)).toEqual(
      events
        .map((e) => e.occurredAt)
        .sort()
        .reverse(), // newest first
    );
    expect(byAction(events, "proposed")?.actorName).toBe("Carla Diaz");
    expect(byAction(events, "accepted")).toMatchObject({
      actorName: "Sam Okafor",
      employeeName: "Sam Okafor",
      leaveType: "Vacation",
      unpaidDays: 0.25,
      recoveryDays: 1,
      balanceBefore: -1.25,
      balanceAfter: 0,
      reason: null,
    });
    expect(byAction(events, "proposed")).toMatchObject({ unpaidDays: 0.25, recoveryDays: 1 });
  });

  it("AC2: a decline shows its reason", async () => {
    const r = await propose();
    await declineResolution(SAM, r.id, { reason: "I'd rather recover it all" }, { store: b.store });
    expect(byAction(await b.repo.listResolutionEvents({}), "declined")).toMatchObject({
      actorName: "Sam Okafor",
      reason: "I'd rather recover it all",
    });
  });

  it("AC2: an expired proposal is recorded with System as the actor", async () => {
    const r = await propose();
    await b.expireNow(r.id);
    await runResolutionExpiry({ store: b.store });
    expect(byAction(await b.repo.listResolutionEvents({}), "expired")).toMatchObject({
      actorName: null,
      unpaidDays: 1.25,
      recoveryDays: 0,
      balanceAfter: 0,
    });
  });

  it("the employee and date filters apply (Philippine dates, inclusive)", async () => {
    await propose();
    const today = phtToday();
    expect(await b.repo.listResolutionEvents({ employeeId: sam })).toHaveLength(1);
    expect(await b.repo.listResolutionEvents({ employeeId: ana })).toEqual([]);
    expect(await b.repo.listResolutionEvents({ from: today, to: today })).toHaveLength(1);
    expect(await b.repo.listResolutionEvents({ to: "2000-01-01" })).toEqual([]);
  });
});

describe("parity — memory vs Postgres read the same resolution history", () => {
  it("events, schedule and overdrawn ids match for the same script", async () => {
    const script = async (b: Backend) => {
      await decideLeaveRequest(
        { userId: maya, role: "manager" },
        SAM_VACATION,
        { decision: "approve" },
        { store: b.decide, notifier },
      );
      const first = (
        await proposeResolution(
          HR,
          {
            userId: sam,
            leaveTypeId: Vacation,
            unpaidDays: 0.25,
            recoveryDays: 1,
            recoveryStartPeriod: start,
            recoveryMonths: 1,
          },
          { store: b.store },
        )
      ).resolution;
      await declineResolution(SAM, first.id, { reason: "Not this month" }, { store: b.store });
      return {
        events: stable(await b.repo.listResolutionEvents({})),
        schedule: (await b.repo.getMyRecoverySchedule(sam)).map(({ resolutionId: _r, ...s }) => s),
        overdrawn: await b.repo.listOverdrawnRequestIds(sam),
      };
    };
    const pg = await script(await postgres());
    const mem = await script(await memory());
    expect(mem).toEqual(pg);
  });
});
