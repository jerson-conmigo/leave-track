import type { PGlite } from "@electric-sql/pglite";
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { LEAVE_TYPE_IDS, USER_IDS } from "@/lib/data/mock/fixtures";
import { mockDb, resetMockDb } from "@/lib/data/mock/store";
import { runNotificationNudges, type NudgeStore } from "@/lib/notifications/nudges";
import { memoryNudgeStore } from "@/lib/notifications/nudges-memory";
import { createPostgresNudgeStore } from "@/lib/notifications/nudges-postgres";
import { closeAfterEachTest, createTestDb } from "../db/helpers";

/**
 * TASK-037 (US-17 AC4, ADR-LeaveTrack-E007) — in-app nudges and the missed-accrual alert, on BOTH
 * stores, with `now` injected so the UTC boundaries are exact. Only Sam's pending Vacation
 * request (manager Maya) is kept live; the other pending fixtures are soft-deleted per test.
 * The fixture accrual covers 2026-11, so November runs never raise the accrual alert.
 */
const { sam, maya, ben, carla } = USER_IDS;
const SAM_REQUEST = "20000000-0000-4000-8000-000000000007";
const RES = "71000000-0000-4000-8000-000000000001";
const NOV_25 = new Date("2026-11-25T04:00:00.000Z");
const H = 3_600_000;
const D = 24 * H;
const at = (base: Date, ms: number) => new Date(base.getTime() + ms);

type Row = { type: string; recipientId: string; key: string; status: string; payload: unknown };
type Backend = {
  store: NudgeStore;
  /** Keep only Sam's pending request live, submitted at `createdAt`. */
  onlySamPending(createdAt: Date): Promise<void>;
  setManager(userId: string, managerId: string): Promise<void>;
  seedProposal(respondBy: Date): Promise<void>;
  claimAccrual(period: string): Promise<void>;
  /** Nudge notifications joined to their outbox row (key = dedupe key = idempotency key). */
  nudges(): Promise<Row[]>;
  reminderEvents(): Promise<{ resolutionId: string; actorId: string | null }[]>;
};

let db: PGlite;
const track = closeAfterEachTest(); // B30
const NUDGE_TYPES = ["request.reminder", "resolution.reminder", "accrual.missed"];

async function postgres(): Promise<Backend> {
  const made = await createTestDb();
  db = track(made.db);
  return {
    store: createPostgresNudgeStore(made.sql),
    async onlySamPending(createdAt) {
      await db.query(
        `update leave_requests set is_deleted = true where status = 'pending' and id <> $1`,
        [SAM_REQUEST],
      );
      await db.query(`update leave_requests set created_at = $2 where id = $1`, [
        SAM_REQUEST,
        createdAt,
      ]);
    },
    async setManager(userId, managerId) {
      await db.query(`update users set manager_id = $2 where id = $1`, [userId, managerId]);
    },
    async seedProposal(respondBy) {
      await db.query(
        `insert into balance_resolutions
           (id, user_id, leave_type_id, status, deficit_at_proposal, unpaid_days_proposed,
            respond_by, proposed_by)
         values ($1, $2, $3, 'proposed', 1.25, 1.25, $4, $5)`,
        [RES, sam, LEAVE_TYPE_IDS.Vacation, respondBy, carla],
      );
    },
    async claimAccrual(period) {
      await db.query(`insert into accrual_runs (period, trigger) values ($1::date, 'manual')`, [
        period,
      ]);
    },
    async nudges() {
      return (
        await db.query<{
          type: string;
          recipient_id: string;
          dedupe_key: string;
          idempotency_key: string;
          status: string;
          payload: unknown;
        }>(
          `select n.type, n.recipient_id, n.dedupe_key, o.idempotency_key, o.status, n.payload
             from notifications n
             left join notification_outbox o on o.notification_id = n.id
            where n.type = any($1::text[])
            order by n.dedupe_key`,
          [NUDGE_TYPES],
        )
      ).rows.map((r) => {
        expect(r.idempotency_key, "outbox key = dedupe key").toBe(r.dedupe_key);
        return {
          type: r.type,
          recipientId: r.recipient_id,
          key: r.dedupe_key,
          status: r.status,
          payload: r.payload,
        };
      });
    },
    async reminderEvents() {
      return (
        await db.query<{ resolution_id: string; actor_id: string | null }>(
          `select resolution_id, actor_id from balance_resolution_events
            where action = 'reminder_sent'`,
        )
      ).rows.map((e) => ({ resolutionId: e.resolution_id, actorId: e.actor_id }));
    },
  };
}

async function memory(): Promise<Backend> {
  resetMockDb();
  return {
    store: memoryNudgeStore,
    async onlySamPending(createdAt) {
      for (const r of mockDb.leaveRequests) {
        if (r.status === "pending" && r.id !== SAM_REQUEST) r.isDeleted = true;
      }
      mockDb.leaveRequests.find((r) => r.id === SAM_REQUEST)!.createdAt = createdAt.toISOString();
    },
    async setManager(userId, managerId) {
      mockDb.users.find((u) => u.id === userId)!.managerId = managerId;
    },
    async seedProposal(respondBy) {
      const now = new Date().toISOString();
      mockDb.balanceResolutions.push({
        id: RES,
        userId: sam,
        leaveTypeId: LEAVE_TYPE_IDS.Vacation,
        status: "proposed",
        deficitAtProposal: 1.25,
        unpaidDaysProposed: 1.25,
        recoveryDaysProposed: 0,
        recoveryStartPeriod: null,
        recoveryMonths: null,
        respondBy: respondBy.toISOString(),
        proposalNumber: 1,
        proposedBy: carla,
        proposedAt: now,
        closedAt: null,
        supersedesId: null,
        unpaidDaysApplied: null,
        recoveryDaysApplied: null,
        responseReason: null,
        decidedBy: null,
        finalReason: null,
      });
    },
    async claimAccrual(period) {
      mockDb.accrualRuns.push({
        period,
        ranAt: new Date().toISOString(),
        trigger: "manual",
        usersAccrued: 0,
        daysAccrued: 0,
        rates: [],
      });
    },
    async nudges() {
      return mockDb.notifications
        .filter((n) => NUDGE_TYPES.includes(n.type))
        .map((n) => {
          const o = mockDb.notificationOutbox.find((x) => x.notificationId === n.id);
          return {
            type: n.type,
            recipientId: n.recipientId,
            key: o?.idempotencyKey ?? "",
            status: o?.status ?? "",
            payload: n.payload,
          };
        })
        .sort((a, b) => (a.key < b.key ? -1 : a.key > b.key ? 1 : 0));
    },
    async reminderEvents() {
      return mockDb.balanceResolutionEvents
        .filter((e) => e.action === "reminder_sent")
        .map((e) => ({ resolutionId: e.resolutionId, actorId: e.actorId }));
    },
  };
}

afterEach(() => resetMockDb());

describe.each<[string, () => Promise<Backend>]>([
  ["postgres", postgres],
  ["memory", memory],
])("%s store — notification nudges", (_name, make) => {
  let b: Backend;
  const run = (now: Date) => runNotificationNudges({ store: b.store }, { now });
  beforeEach(async () => {
    b = await make();
  });

  describe("approval reminders (AC1)", () => {
    it("UTC boundary: exactly 3 days pending is not nudged; 3 days + 1 second is", async () => {
      await b.onlySamPending(at(NOV_25, -3 * D));
      expect((await run(NOV_25)).approvalReminders).toBe(0);
      await b.onlySamPending(at(NOV_25, -3 * D - 1000));
      expect((await run(NOV_25)).approvalReminders).toBe(1);
      const [n] = await b.nudges();
      expect(n).toMatchObject({
        type: "request.reminder",
        recipientId: maya,
        key: `request.reminder:${SAM_REQUEST}:${maya}:2026-11-25`,
        status: "pending", // outbox row written, never delivered (email is TASK-058)
        payload: { requestId: SAM_REQUEST, requesterName: "Sam Okafor", pendingDays: 3 },
      });
    });

    it("at most once per Philippine day: a re-run the same day writes nothing; the next PHT day writes one", async () => {
      await b.onlySamPending(at(NOV_25, -10 * D));
      const lateNight = new Date("2026-11-25T15:59:59.000Z"); // 23:59:59 PHT
      expect((await run(NOV_25)).approvalReminders).toBe(1);
      expect((await run(lateNight)).approvalReminders).toBe(0); // still 2026-11-25 in PHT
      expect(await b.nudges()).toHaveLength(1);
      expect((await run(new Date("2026-11-25T16:00:00.000Z"))).approvalReminders).toBe(1); // 00:00 PHT, 26 Nov
      expect((await b.nudges()).map((n) => n.key.slice(-10))).toEqual(["2026-11-25", "2026-11-26"]);
    });

    it("missed runs are caught up: after skipping days, the next run nudges once (not once per missed day)", async () => {
      await b.onlySamPending(at(NOV_25, -4 * D));
      expect((await run(at(NOV_25, 3 * D))).approvalReminders).toBe(1);
      expect(await b.nudges()).toHaveLength(1);
    });

    it("routes to the approver at RUN time and never to the requester", async () => {
      await b.onlySamPending(at(NOV_25, -5 * D));
      await b.setManager(sam, ben); // the org chart changed after Sam submitted
      await run(NOV_25);
      expect((await b.nudges()).map((n) => n.recipientId)).toEqual([ben]);
    });
  });

  describe("resolution reminders (AC2)", () => {
    beforeEach(async () => {
      await b.onlySamPending(NOV_25); // not due, so only resolutions count here
    });

    it("UTC boundary: exactly 24 hours left is reminded, once, with a system reminder_sent event", async () => {
      await b.seedProposal(at(NOV_25, 24 * H));
      expect((await run(NOV_25)).resolutionReminders).toBe(1);
      expect((await run(at(NOV_25, H))).resolutionReminders).toBe(0); // once per resolution
      expect(await b.nudges()).toMatchObject([
        {
          type: "resolution.reminder",
          recipientId: sam,
          key: `resolution.reminder:${RES}`,
          status: "pending",
          payload: { resolutionId: RES, leaveType: "Vacation", deficit: 1.25 },
        },
      ]);
      expect(await b.reminderEvents()).toEqual([{ resolutionId: RES, actorId: null }]);
    });

    it("24 hours + 1 second left is too early; a passed deadline is never reminded", async () => {
      await b.seedProposal(at(NOV_25, 24 * H + 1000));
      expect((await run(NOV_25)).resolutionReminders).toBe(0);
      expect((await run(at(NOV_25, 25 * H))).resolutionReminders).toBe(0); // deadline passed
      expect(await b.reminderEvents()).toEqual([]);
    });
  });

  describe("missed-accrual alert (AC3)", () => {
    const accrualAlerts = async () => (await b.nudges()).filter((n) => n.type === "accrual.missed");
    beforeEach(async () => {
      await b.onlySamPending(new Date("2026-12-01T00:00:00.000Z")); // never due in these runs
    });

    it("PHT boundary: not on the 1st (23:59:59 PHT); from the 2nd (00:00 PHT) every HR Admin, with a monthly key", async () => {
      expect((await run(new Date("2026-12-01T15:59:59.000Z"))).accrualAlerts).toBe(0);
      expect((await run(new Date("2026-12-01T16:00:00.000Z"))).accrualAlerts).toBe(1);
      expect(await b.nudges()).toMatchObject([
        {
          type: "accrual.missed",
          recipientId: carla,
          key: `accrual.missed:2026-12:${carla}`,
          status: "pending",
          payload: { period: "2026-12-01", lastPeriod: "2026-11-01" },
        },
      ]);
    });

    it("once per PHT month: daily re-runs for the rest of the month add nothing", async () => {
      expect((await run(new Date("2026-12-02T04:00:00.000Z"))).accrualAlerts).toBe(1);
      for (const day of ["02T20", "03T04", "15T04", "31T23"]) {
        const [d, h] = day.split("T");
        expect((await run(new Date(`2026-12-${d}T${h}:59:59.000Z`))).accrualAlerts).toBe(0);
      }
      expect(await accrualAlerts()).toHaveLength(1); // approval reminders aren't counted here
    });

    it("a new month gets its own key: January still missing alerts again, once", async () => {
      await run(new Date("2026-12-02T04:00:00.000Z"));
      expect((await run(new Date("2027-01-01T04:00:00.000Z"))).accrualAlerts).toBe(0); // the 1st
      expect((await run(new Date("2027-01-02T04:00:00.000Z"))).accrualAlerts).toBe(1);
      expect((await run(new Date("2027-01-20T04:00:00.000Z"))).accrualAlerts).toBe(0);
      expect((await accrualAlerts()).map((n) => n.key)).toEqual([
        `accrual.missed:2026-12:${carla}`,
        `accrual.missed:2027-01:${carla}`,
      ]);
    });

    it("stops as soon as the month is accrued", async () => {
      await b.claimAccrual("2026-12-01");
      expect((await run(new Date("2026-12-05T04:00:00.000Z"))).accrualAlerts).toBe(0);
    });
  });
});

describe("postgres only — database-enforced dedupe, concurrency and retries", () => {
  it("the unique dedupe_key refuses a duplicate even outside the job", async () => {
    const b = await postgres();
    await b.onlySamPending(at(NOV_25, -5 * D));
    await runNotificationNudges({ store: b.store }, { now: NOV_25 });
    const key = `request.reminder:${SAM_REQUEST}:${maya}:2026-11-25`;
    await expect(
      db.query(
        `insert into notifications (recipient_id, type, payload, dedupe_key)
         values ($1, 'request.reminder', '{}', $2)`,
        [maya, key],
      ),
    ).rejects.toThrow(/notifications_dedupe_key_key/);
  });

  it("overlapping runs on different days of one month write one missed-accrual alert", async () => {
    const b = await postgres();
    await b.onlySamPending(new Date("2026-12-01T00:00:00.000Z"));
    const store = b.store;
    const results = await Promise.allSettled(
      ["2026-12-02T04:00:00.000Z", "2026-12-02T04:00:00.000Z", "2026-12-09T04:00:00.000Z"].map(
        (iso) => runNotificationNudges({ store }, { now: new Date(iso) }),
      ),
    );
    expect(results.every((r) => r.status === "fulfilled")).toBe(true);
    expect((await b.nudges()).filter((n) => n.type === "accrual.missed")).toHaveLength(1);
  });

  it("three overlapping runs write each reminder exactly once", async () => {
    // PGlite serialises transactions (B42): this proves the ON CONFLICT logic, not row locking.
    const b = await postgres();
    await b.onlySamPending(at(NOV_25, -5 * D));
    await b.seedProposal(at(NOV_25, 2 * H));
    const store = b.store;
    const results = await Promise.allSettled(
      [0, 1, 2].map(() => runNotificationNudges({ store }, { now: NOV_25 })),
    );
    expect(results.every((r) => r.status === "fulfilled")).toBe(true);
    expect(await b.nudges()).toHaveLength(2);
    expect(await b.reminderEvents()).toHaveLength(1);
  });

  it("break-and-restore: a failing run writes nothing; the retry writes everything once", async () => {
    const b = await postgres();
    await b.onlySamPending(at(NOV_25, -5 * D));
    await b.seedProposal(at(NOV_25, 2 * H));
    await db.exec(`
      create function test_break_reminder() returns trigger language plpgsql as $$
      begin raise exception 'probe: reminder refused'; end $$;
      create trigger test_break_reminder before insert on balance_resolution_events
        for each row when (new.action = 'reminder_sent') execute function test_break_reminder();
    `);
    await expect(runNotificationNudges({ store: b.store }, { now: NOV_25 })).rejects.toThrow(
      /probe: reminder refused/,
    );
    expect(await b.nudges()).toEqual([]); // the approval reminder rolled back too
    const outbox = await db.query<{ n: number }>(
      `select count(*)::int n from notification_outbox where idempotency_key like '%.reminder:%'`,
    );
    expect(outbox.rows[0]!.n).toBe(0);

    await db.exec(`drop trigger test_break_reminder on balance_resolution_events`);
    const res = await runNotificationNudges({ store: b.store }, { now: NOV_25 });
    expect(res).toEqual({ approvalReminders: 1, resolutionReminders: 1, accrualAlerts: 0 });
    expect(await runNotificationNudges({ store: b.store }, { now: NOV_25 })).toEqual({
      approvalReminders: 0,
      resolutionReminders: 0,
      accrualAlerts: 0,
    });
  });

  it("existing notifications keep a NULL dedupe_key (TASK-030 behaviour unchanged)", async () => {
    await postgres();
    await db.query(
      `insert into notifications (recipient_id, type, payload) values ($1, 'request.decided', '{}'),
                                                                     ($1, 'request.decided', '{}')`,
      [sam],
    );
    const rows = await db.query<{ n: number }>(
      `select count(*)::int n from notifications where dedupe_key is null`,
    );
    expect(rows.rows[0]!.n).toBeGreaterThanOrEqual(2); // NULLs never conflict
  });
});

describe("parity — memory vs Postgres", () => {
  it("same counts, recipients, keys and payloads for one script", async () => {
    const script = async (b: Backend) => {
      await b.onlySamPending(at(NOV_25, -5 * D));
      await b.seedProposal(at(NOV_25, 2 * H));
      const out = [];
      for (const now of [NOV_25, NOV_25, new Date("2026-12-02T04:00:00.000Z")]) {
        out.push(await runNotificationNudges({ store: b.store }, { now }));
      }
      return { out, nudges: await b.nudges(), events: await b.reminderEvents() };
    };
    const pg = await script(await postgres());
    const mem = await script(await memory());
    expect(mem).toEqual(pg);
  });
});

describe("no email dependency (TASK-037 is in-app only; delivery is TASK-058)", () => {
  it("lib/notifications makes no network call and reads no email configuration", () => {
    const dir = path.join(process.cwd(), "lib/notifications");
    for (const f of readdirSync(dir)) {
      const src = readFileSync(path.join(dir, f), "utf8");
      expect(src, f).not.toMatch(/\bfetch\(|RESEND|SMTP|nodemailer|process\.env/);
    }
  });
});
