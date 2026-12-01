import type { PGlite } from "@electric-sql/pglite";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { isAppError } from "@/lib/api/errors";
import { USER_IDS, LEAVE_TYPE_IDS } from "@/lib/data/mock/fixtures";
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
import { notificationHref, notificationText } from "@/lib/notifications/format";
import type { Notification } from "@/lib/notifications/types";
import {
  listOpenConflicts,
  recordConflictException,
} from "@/lib/work-requests/conflict-exceptions";
import { memoryWorkRequestStore } from "@/lib/work-requests/memory-store";
import { createPostgresWorkRequestStore } from "@/lib/work-requests/postgres-store";
import { cancelWorkRequest, submitWorkRequest } from "@/lib/work-requests/service";
import type { NewWorkRequest, WorkRequestStore } from "@/lib/work-requests/store";
import { closeAfterEachTest, createTestDb } from "../db/helpers";
import { future } from "../support/dates";

/**
 * TASK-060 (PRD R-12) — leave ↔ work-request conflicts on BOTH stores:
 *  - a work request is refused on a date the employee's LIVE leave CHARGES (business days as of
 *    the leave's submission — so a holiday added later still counts; calendar-rule leave charges
 *    every date); rejected / cancelled leave blocks nothing;
 *  - a weekend / holiday inside business-day leave is NOT charged → allowed (the documented
 *    limitation) — but the approver sees a non-blocking warning;
 *  - HR exceptions (keep_both) and dispositions (keep_both / follow_up) — reason required,
 *    HR only, never own, append-only, employee + manager notified; nothing changes any request;
 *  - the database enforces it with the application checks out of the way, both directions.
 * Dates come from future() (weekday-stable, always ahead of the real clock); work requests get an
 * injected `now` after them.
 */
const { ana, ben, carla, jordan } = USER_IDS;
const { Vacation, Sick } = LEAVE_TYPE_IDS;
const HR = { userId: carla, role: "hr_admin" as const };
const BEN = { userId: ben, role: "manager" as const };
const notifier: Notifier = {
  leaveRequestSubmitted: vi.fn().mockResolvedValue(undefined),
  leaveRequestDecided: vi.fn().mockResolvedValue(undefined),
};

const shift = (iso: string, days: number) => {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
};
const MON = future("2027-03-08");
const WED = shift(MON, 2);
const FRI = shift(MON, 4);
const SAT = shift(MON, 5);
const MON2 = shift(MON, 7);
const NOW = new Date(`${shift(MON, 12)}T10:00:00Z`); // after the week — the work is "done"
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

type Backend = {
  work: WorkRequestStore;
  holidays: HolidayStore;
  submitStore: SubmitStore;
  decideStore: DecideStore;
  cancelStore: CancelStore;
  repo: LeaveRepository;
  /** A work request that predates TASK-060 (written past the conflict guard). */
  legacyWorkRequest(input: NewWorkRequest): Promise<string>;
  notifications(type: string): Promise<{ recipientId: string; n: Notification }[]>;
  eventsOf(workRequestId: string): Promise<string[]>;
  leaveStatus(id: string): Promise<string>;
  workStatus(id: string): Promise<string>;
};

let db: PGlite;
const track = closeAfterEachTest();

async function postgres(): Promise<Backend> {
  const made = await createTestDb();
  db = track(made.db);
  const work = createPostgresWorkRequestStore(made.sql);
  return {
    work,
    holidays: createPostgresHolidayStore(made.sql),
    submitStore: createPostgresSubmitStore(made.sql),
    decideStore: createPostgresDecideStore(made.sql),
    cancelStore: createPostgresCancelStore(made.sql),
    repo: createPostgresRepository(made.sql),
    async legacyWorkRequest(input) {
      await db.query(`alter table work_requests disable trigger work_requests_leave_conflict`);
      const w = await work.insertWithAudit(input);
      await db.query(`alter table work_requests enable trigger work_requests_leave_conflict`);
      return w!.id;
    },
    async notifications(type) {
      return (
        await db.query<{ recipient_id: string; payload: unknown; created_at: string }>(
          `select recipient_id, payload, created_at from notifications where type = $1
            order by recipient_id`,
          [type],
        )
      ).rows.map((r) => ({
        recipientId: r.recipient_id,
        n: {
          id: "x",
          recipientId: r.recipient_id,
          type,
          payload: r.payload,
          readAt: null,
          createdAt: r.created_at,
        } as unknown as Notification,
      }));
    },
    async eventsOf(id) {
      return (
        await db.query<{ action: string }>(
          `select action from work_request_events where work_request_id = $1 order by occurred_at`,
          [id],
        )
      ).rows.map((r) => r.action);
    },
    async leaveStatus(id) {
      return (
        await db.query<{ s: string }>(`select status::text s from leave_requests where id = $1`, [
          id,
        ])
      ).rows[0]!.s;
    },
    async workStatus(id) {
      return (
        await db.query<{ s: string }>(`select status s from work_requests where id = $1`, [id])
      ).rows[0]!.s;
    },
  };
}

async function memory(): Promise<Backend> {
  resetMockDb();
  return {
    work: memoryWorkRequestStore,
    holidays: memoryHolidayStore,
    submitStore: memorySubmitStore,
    decideStore: memoryDecideStore,
    cancelStore: memoryCancelStore,
    repo: mockRepository,
    async legacyWorkRequest(input) {
      const id = crypto.randomUUID();
      mockDb.workRequests.push({
        id,
        ...input,
        status: "pending",
        decidedBy: null,
        decidedAt: null,
        decisionReason: null,
        ctoDays: null,
        createdAt: new Date().toISOString(),
      });
      return id;
    },
    async notifications(type) {
      return mockDb.notifications
        .filter((n) => n.type === type)
        .map((n) => ({ recipientId: n.recipientId, n }))
        .sort((a, b) => a.recipientId.localeCompare(b.recipientId));
    },
    async eventsOf(id) {
      return mockDb.workRequestEvents.filter((e) => e.workRequestId === id).map((e) => e.action);
    },
    async leaveStatus(id) {
      return mockDb.leaveRequests.find((r) => r.id === id)!.status;
    },
    async workStatus(id) {
      return mockDb.workRequests.find((w) => w.id === id)!.status;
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
])("%s store — leave ↔ work-request conflicts (TASK-060)", (_name, make) => {
  let b: Backend;
  beforeEach(async () => {
    b = await make();
  });

  const leave = (start: string, end: string, typeId: string = Vacation, userId: string = ana) =>
    submitLeaveRequest(
      { userId },
      { leaveTypeId: typeId, startDate: start, endDate: end, reason: "Time off" },
      { store: b.submitStore, notifier },
    );
  const work = (date: string, userId: string = ana) =>
    submitWorkRequest(
      { userId },
      { workDate: date, hours: 8, compensation: "cto", reason: "Called in" },
      { store: b.work, now: NOW },
    );
  const holiday = async (date: string) => {
    await sleep(5); // strictly after the leave's created_at (memory timestamps are ms)
    await addHoliday(HR, { date, name: "Added later", kind: "regular" }, { store: b.holidays });
  };
  const record = (
    input: Record<string, unknown>,
    who: { userId: string; role: "hr_admin" | "manager" } = HR,
  ) =>
    recordConflictException(
      who,
      { reason: "Called in for the release", ...input },
      { store: b.work },
    );

  /** Ana's Mon–Fri leave, then HR adds Wednesday as a holiday: the leave CHARGED Wednesday. */
  async function chargedHoliday(typeId: string = Vacation) {
    const { request } = await leave(MON, FRI, typeId);
    expect(request.days).toBe(5);
    await holiday(WED);
    return request.id;
  }

  describe("leave first, then a work request (AC1, AC3)", () => {
    it("is refused on a date the pending leave charged (holiday added after the leave)", async () => {
      await chargedHoliday();
      expect(await failure(work(WED))).toMatchObject({
        status: 400,
        message: expect.stringMatching(
          /^You're on pending Vacation leave that day \(.+\)\. A day can't be both leave and claimed work/,
        ),
      });
    });

    it("is refused while the leave is approved, and allowed once it is cancelled", async () => {
      const id = await chargedHoliday();
      await decideLeaveRequest(
        BEN,
        id,
        { decision: "approve" },
        { store: b.decideStore, notifier },
      );
      expect((await failure(work(WED))).message).toMatch(/approved Vacation leave/);
      await cancelLeaveRequest({ userId: ana }, id, { store: b.cancelStore }); // not started yet
      expect((await work(WED)).request.status).toBe("pending");
    });

    it("is allowed once the leave is rejected", async () => {
      const id = await chargedHoliday();
      await decideLeaveRequest(
        BEN,
        id,
        { decision: "reject", reason: "Busy week" },
        { store: b.decideStore, notifier },
      );
      expect((await work(WED)).request.status).toBe("pending");
    });

    it("applies to every leave type (Sick too)", async () => {
      await chargedHoliday(Sick);
      expect((await failure(work(WED))).message).toMatch(/pending Sick leave/);
    });

    it("KNOWN LIMITATION: a weekend inside business-day leave isn't charged, so it is allowed — with a warning for the approver", async () => {
      const { request } = await leave(FRI, MON2); // Fri + Mon charged; Sat/Sun not
      expect(request.days).toBe(2);
      const { request: w } = await work(SAT);
      expect(w.status).toBe("pending");
      const [view] = await b.repo.listTeamWorkRequests(ben, { status: "pending" });
      expect(view).toMatchObject({
        id: w.id,
        coveringLeave: { leaveType: "Vacation", startDate: FRI, endDate: MON2, status: "pending" },
        hasException: false,
      });
    });

    it("a holiday that already existed when the leave was submitted isn't charged — allowed", async () => {
      await addHoliday(
        HR,
        { date: WED, name: "Known holiday", kind: "regular" },
        { store: b.holidays },
      );
      const { request } = await leave(MON, FRI);
      expect(request.days).toBe(4);
      expect((await work(WED)).request.status).toBe("pending");
    });
  });

  describe("work request first, then leave (AC2, AC3)", () => {
    it("the service's pre-check finds a live work request on a date the new leave would charge", async () => {
      const { request: w } = await work(SAT);
      expect(await b.submitStore.findWorkConflict(ana, [FRI, SAT])).toBe(SAT);
      await cancelWorkRequest({ userId: ana }, w.id, { store: b.work });
      expect(await b.submitStore.findWorkConflict(ana, [FRI, SAT])).toBeNull();
    });

    it("calendar-rule leave over a live work-request date is refused by the store (database rule / mirror)", async () => {
      await work(SAT);
      await expect(
        b.submitStore.insertRequestWithAudit({
          userId: ana,
          leaveTypeId: Vacation,
          startDate: FRI,
          endDate: MON2,
          reason: "Legacy-style",
          days: 4,
          dayCountRule: "calendar",
        }),
      ).rejects.toMatchObject({ code: "23514", constraint: "leave_requests_work_conflict" });
    });

    it("business-day leave around a weekend work date is allowed (the weekend isn't charged)", async () => {
      await work(SAT);
      expect((await leave(FRI, MON2)).request.days).toBe(2);
    });
  });

  describe("HR exceptions and dispositions (AC5, AC6)", () => {
    it("keep_both for a new conflict lets the work request through; employee and manager are notified", async () => {
      const leaveId = await chargedHoliday();
      const { exception } = await record({
        userId: ana,
        workDate: WED,
        disposition: "keep_both",
        leaveRequestId: leaveId,
      });
      expect(exception).toMatchObject({
        userId: ana,
        workDate: WED,
        disposition: "keep_both",
        origin: "new_conflict",
        createdBy: carla,
      });
      const { request: w } = await work(WED);
      expect(w.status).toBe("pending");
      expect(await b.leaveStatus(leaveId)).toBe("pending"); // nothing changed
      const [view] = await b.repo.listTeamWorkRequests(ben, { status: "pending" });
      expect(view).toMatchObject({ hasException: true, coveringLeave: { leaveType: "Vacation" } });

      const sent = await b.notifications("work_request.conflict_exception");
      expect(sent.map((s) => s.recipientId).sort()).toEqual([ana, ben].sort());
      const toAna = sent.find((s) => s.recipientId === ana)!.n;
      const toBen = sent.find((s) => s.recipientId === ben)!.n;
      expect(notificationText(toAna)).toMatch(
        /^Carla .+ \(HR\) recorded that your leave and weekend & holiday work on .+ may both stand\. Reason: Called in for the release$/,
      );
      expect(notificationText(toBen)).toMatch(
        /recorded that Ana Reyes's leave and weekend & holiday/,
      );
      expect(notificationHref(toAna)).toBe("/work-requests");
      expect(notificationHref(toBen)).toBe("/approvals");
    });

    it("works in either order: an exception recorded after the work request exists", async () => {
      const { request: w } = await work(SAT);
      await record({ userId: ana, workDate: SAT, disposition: "keep_both", workRequestId: w.id });
      expect(await b.eventsOf(w.id)).toEqual(["submitted", "conflict_exception"]);
    });

    it("only HR, never their own date, always a reason, keep_both only for a new conflict, once", async () => {
      await chargedHoliday();
      expect(
        (await failure(record({ userId: ana, workDate: WED, disposition: "keep_both" }, BEN)))
          .status,
      ).toBe(403);
      expect(
        (await failure(record({ userId: carla, workDate: WED, disposition: "keep_both" }))).status,
      ).toBe(403);
      expect(
        await failure(
          record({ userId: ana, workDate: WED, disposition: "keep_both", reason: " " }),
        ),
      ).toMatchObject({ status: 400, message: "Give a reason (at least 3 characters)." });
      expect(
        await failure(record({ userId: ana, workDate: WED, disposition: "follow_up" })),
      ).toMatchObject({ status: 400, message: /only be resolved by keeping both/ });
      await record({ userId: ana, workDate: WED, disposition: "keep_both" });
      expect(
        (await failure(record({ userId: ana, workDate: WED, disposition: "keep_both" }))).status,
      ).toBe(409);
    });

    it("refuses an exception when there is nothing to resolve on that date", async () => {
      expect(
        await failure(record({ userId: jordan, workDate: WED, disposition: "keep_both" })),
      ).toMatchObject({ status: 400, message: /no live leave or work request/ });
    });

    it("existing conflicts are listed for HR until a disposition is recorded; neither request changes", async () => {
      const leaveId = await chargedHoliday();
      const workId = await b.legacyWorkRequest({
        userId: ana,
        workDate: WED,
        classification: "regular_holiday",
        holidayId: null,
        holidayName: "Added later",
        hours: 8,
        compensation: "cash",
        reason: "Before TASK-060",
      });
      const queue = await listOpenConflicts(HR, { store: b.work });
      expect(queue).toEqual([
        expect.objectContaining({
          userId: ana,
          workDate: WED,
          workRequestId: workId,
          leaveRequestId: leaveId,
          leaveType: "Vacation",
          leaveStatus: "pending",
          workStatus: "pending",
        }),
      ]);
      expect((await failure(listOpenConflicts(BEN, { store: b.work }))).status).toBe(403);

      const { exception } = await record({
        userId: ana,
        workDate: WED,
        disposition: "follow_up",
        reason: "Payroll will reverse the leave day",
        leaveRequestId: leaveId,
        workRequestId: workId,
      });
      expect(exception).toMatchObject({ origin: "existing_conflict", disposition: "follow_up" });
      expect(await listOpenConflicts(HR, { store: b.work })).toEqual([]);
      expect(await b.leaveStatus(leaveId)).toBe("pending");
      expect(await b.workStatus(workId)).toBe("pending");
      expect(await b.eventsOf(workId)).toContain("conflict_exception");
      const sent = await b.notifications("work_request.conflict_exception");
      expect(notificationText(sent.find((s) => s.recipientId === ana)!.n)).toMatch(
        /will be resolved by HR outside LeaveTrack\. Reason: Payroll will reverse the leave day$/,
      );
      // follow_up is not an exception: a NEW work request on that date is still refused.
      await cancelWorkRequest({ userId: ana }, workId, { store: b.work });
      expect((await failure(work(WED))).status).toBe(400);
    });

    it("a manager-less employee: only they are notified", async () => {
      // Ben's manager is Carla — the HR Admin recording it — so only Ben is notified.
      await leave(MON, FRI, Vacation, ben);
      await holiday(WED);
      await record({ userId: ben, workDate: WED, disposition: "keep_both" });
      const sent = await b.notifications("work_request.conflict_exception");
      expect(sent.map((s) => s.recipientId)).toEqual([ben]);
    });
  });

  it("AC4: a racing leave and work request for the same charged date — exactly one is accepted", async () => {
    await addHoliday(HR, { date: WED, name: "Holiday", kind: "regular" }, { store: b.holidays });
    // Calendar-rule leave charges Wednesday; the work request is for Wednesday. Pre-checks are
    // skipped (store level): the database rule / its mirror decides.
    const results = await Promise.allSettled([
      b.work.insertWithAudit({
        userId: ana,
        workDate: WED,
        classification: "regular_holiday",
        holidayId: null,
        holidayName: "Holiday",
        hours: 8,
        compensation: "cto",
        reason: "Race",
      }),
      b.submitStore.insertRequestWithAudit({
        userId: ana,
        leaveTypeId: Vacation,
        startDate: MON,
        endDate: FRI,
        reason: "Race",
        days: 5,
        dayCountRule: "calendar",
      }),
    ]);
    expect(results.filter((r) => r.status === "fulfilled")).toHaveLength(1);
    expect(
      (results.find((r) => r.status === "rejected") as PromiseRejectedResult).reason,
    ).toMatchObject({ code: "23514" });
  });
});

describe("postgres only — the database enforces it (application checks bypassed)", () => {
  beforeEach(async () => {
    await postgres();
  });

  it("a raw work-request insert on a charged date is refused; with keep_both it is allowed", async () => {
    await db.query(
      `insert into leave_requests (user_id, leave_type_id, start_date, end_date, reason, status, days, day_count_rule)
       values ($1, $2, $3, $4, 'Raw', 'pending', 5, 'calendar')`,
      [ana, Vacation, MON, FRI],
    );
    const insertWork = () =>
      db.query(
        `insert into work_requests (user_id, work_date, classification, hours, compensation, reason)
         values ($1, $2, 'rest_day', 8, 'cash', 'Raw')`,
        [ana, FRI], // a weekday the calendar-rule leave charges,
      );
    await expect(insertWork()).rejects.toMatchObject({
      code: "23514",
      constraint: "work_requests_leave_conflict",
    });
    await db.query(
      `insert into work_conflict_exceptions (user_id, work_date, disposition, origin, reason, created_by)
       values ($1, $2, 'keep_both', 'new_conflict', 'Called in', $3)`,
      [ana, FRI, carla],
    );
    await insertWork();
  });

  it("exception records: HR only, matching records, append-only", async () => {
    await db.query(
      `insert into leave_requests (user_id, leave_type_id, start_date, end_date, reason, status, days, day_count_rule)
       values ($1, $2, $3, $4, 'Raw', 'pending', 5, 'calendar')`,
      [ana, Vacation, MON, FRI],
    );
    const insert = (by: string, extra = "") =>
      db.query(
        `insert into work_conflict_exceptions (user_id, work_date, disposition, origin, reason, created_by${extra ? ", leave_request_id" : ""})
         values ($1, $2, 'keep_both', 'new_conflict', 'Because', $3${extra ? ", $4" : ""})`,
        extra ? [ana, WED, by, extra] : [ana, WED, by],
      );
    await expect(insert(ben)).rejects.toMatchObject({
      constraint: "work_conflict_exceptions_hr_only",
    });
    const other = (
      await db.query<{ id: string }>(`select id from leave_requests where user_id <> $1 limit 1`, [
        ana,
      ])
    ).rows[0]!.id;
    await expect(insert(carla, other)).rejects.toMatchObject({
      constraint: "work_conflict_exceptions_records_match",
    });
    await insert(carla);
    await expect(
      db.query(`update work_conflict_exceptions set reason = 'Changed'`),
    ).rejects.toMatchObject({ code: "23001", constraint: "work_conflict_exceptions_append_only" });
    await expect(db.query(`delete from work_conflict_exceptions`)).rejects.toMatchObject({
      constraint: "work_conflict_exceptions_append_only",
    });
  });
});
