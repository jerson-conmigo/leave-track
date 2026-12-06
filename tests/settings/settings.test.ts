import type { PGlite } from "@electric-sql/pglite";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { isAppError } from "@/lib/api/errors";
import { LEAVE_TYPE_IDS, USER_IDS } from "@/lib/data/mock/fixtures";
import { resetMockDb } from "@/lib/data/mock/store";
import { toAppError } from "@/lib/db/errors";
import { decideLeaveRequest } from "@/lib/leave-requests/decide";
import { memoryDecideStore, memorySubmitStore } from "@/lib/leave-requests/memory-store";
import type { Notifier } from "@/lib/leave-requests/notifier";
import {
  createPostgresDecideStore,
  createPostgresSubmitStore,
} from "@/lib/leave-requests/postgres-store";
import type { DecideStore, SubmitStore } from "@/lib/leave-requests/store";
import { submitLeaveRequest } from "@/lib/leave-requests/submit";
import { memorySettingsStore } from "@/lib/settings/memory-store";
import { createPostgresSettingsStore } from "@/lib/settings/postgres-store";
import { getHrSettings, readSettings, updateSetting } from "@/lib/settings/service";
import type { SettingsStore } from "@/lib/settings/store";
import { closeAfterEachTest, createTestDb } from "../db/helpers";
import { future } from "../support/dates";

/**
 * TASK-040 (US-18) — HR settings on BOTH stores: AC1 out-of-range values refused (service and
 * database), AC2 every change audited (who, from, to; append-only; raw SQL too), HR only, and
 * the maximum request length applying to NEW requests only. AC3 (open proposals keep their
 * deadline) is in tests/resolutions/propose.test.ts; the idle timeout in tests/auth.
 */
const { ana, ben, carla } = USER_IDS;
const HR = { userId: carla, role: "hr_admin" as const };
const notifier: Notifier = {
  leaveRequestSubmitted: vi.fn().mockResolvedValue(undefined),
  leaveRequestDecided: vi.fn().mockResolvedValue(undefined),
};

type Backend = { store: SettingsStore; submit: SubmitStore; decide: DecideStore };
let db: PGlite;
const track = closeAfterEachTest();

async function postgres(): Promise<Backend> {
  const made = await createTestDb();
  db = track(made.db);
  return {
    store: createPostgresSettingsStore(made.sql),
    submit: createPostgresSubmitStore(made.sql),
    decide: createPostgresDecideStore(made.sql),
  };
}
async function memory(): Promise<Backend> {
  resetMockDb();
  return { store: memorySettingsStore, submit: memorySubmitStore, decide: memoryDecideStore };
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
])("%s store — HR settings (TASK-040)", (_name, make) => {
  let b: Backend;
  beforeEach(async () => {
    b = await make();
  });
  const set = (key: string, value: unknown, who: { userId: string; role: string } = HR) =>
    updateSetting(who as unknown as typeof HR, key, { value }, { store: b.store });

  it("defaults equal today's behaviour until HR sets a value", async () => {
    expect(await readSettings({ store: b.store })).toMatchObject({
      resolution_response_days: 3,
      max_request_days: 90,
      session_idle_timeout_minutes: expect.any(Number),
    });
  });

  it("AC1: out-of-range, fractional or non-numeric values are refused with the range", async () => {
    for (const [key, value] of [
      ["resolution_response_days", 0],
      ["resolution_response_days", 15],
      ["resolution_response_days", 2.5],
      ["session_idle_timeout_minutes", 4],
      ["session_idle_timeout_minutes", 481],
      ["max_request_days", 0],
      ["max_request_days", 366],
      ["cto_hours_per_day", 0.5],
      ["cto_hours_per_day", 25],
      ["max_request_days", "30"],
    ] as const) {
      expect(await failure(set(key, value)), `${key}=${value}`).toMatchObject({
        status: 400,
        message: expect.stringMatching(/^Enter a (whole )?number from \d+ to \d+ /),
      });
    }
    expect((await failure(set("no_such_setting", 1))).status).toBe(404);
  });

  it("AC2: each change is recorded — who, from, to — newest first; HR only", async () => {
    await set("max_request_days", 60);
    await set("max_request_days", 45);
    await set("cto_hours_per_day", 7.5);
    const { values, isSet, changes } = await getHrSettings(HR, { store: b.store });
    expect(values).toMatchObject({ max_request_days: 45, cto_hours_per_day: 7.5 });
    expect(isSet).toMatchObject({ max_request_days: true, resolution_response_days: true });
    const mine = changes.filter((c) => c.changedBy === carla);
    expect(
      mine.slice(0, 3).map((c) => [c.key, Number(c.oldValue ?? 0), Number(c.newValue)]),
    ).toEqual([
      ["cto_hours_per_day", 8, 7.5], // the dev/test sample was 8
      ["max_request_days", 60, 45],
      ["max_request_days", 0, 60], // never set before (old value null)
    ]);
    expect(mine[0]!.changedByName).toMatch(/^Carla/);
    for (const who of [
      { userId: ben, role: "manager" },
      { userId: ana, role: "employee" },
    ]) {
      expect((await failure(set("max_request_days", 30, who))).status).toBe(403);
      expect(
        (
          await failure(
            getHrSettings(who as { userId: string; role: "manager" | "employee" }, {
              store: b.store,
            }),
          )
        ).status,
      ).toBe(403);
    }
  });

  it("TASK-063: 'Allow two-step verification' is an on/off switch — 0 or 1, off until HR turns it on, audited, HR only", async () => {
    expect((await readSettings({ store: b.store })).two_step_available).toBe(0); // the default: off
    for (const bad of [2, -1, 0.5, "1", true, null, Number.NaN]) {
      expect(await failure(set("two_step_available", bad)), String(bad)).toMatchObject({
        status: 400,
        message: "Send 0 (off) or 1 (on).",
      });
    }
    for (const who of [
      { userId: ben, role: "manager" },
      { userId: ana, role: "employee" },
    ]) {
      expect((await failure(set("two_step_available", 1, who))).status).toBe(403);
    }
    await set("two_step_available", 1);
    expect((await readSettings({ store: b.store })).two_step_available).toBe(1);
    await set("two_step_available", 0);
    expect((await readSettings({ store: b.store })).two_step_available).toBe(0);
    const { changes } = await getHrSettings(HR, { store: b.store });
    const mine = changes.filter((c) => c.key === "two_step_available" && c.changedBy === carla);
    expect(mine.slice(0, 2).map((c) => [Number(c.oldValue ?? 0), Number(c.newValue)])).toEqual([
      [1, 0], // newest first: turned off …
      [0, 1], // … after being turned on
    ]);
    expect(mine[0]!.changedByName).toMatch(/^Carla/);
  });

  it("the maximum request length applies to NEW requests only", async () => {
    await set("max_request_days", 5);
    const submit = (start: string, end: string) =>
      submitLeaveRequest(
        { userId: ana },
        {
          leaveTypeId: LEAVE_TYPE_IDS.Unpaid,
          startDate: future(start),
          endDate: future(end),
          reason: "Trip",
        },
        { store: b.submit, notifier },
      );
    expect(await failure(submit("2027-03-01", "2027-03-07"))).toMatchObject({
      status: 400,
      message: "A request can be at most 5 days.",
    });
    expect((await submit("2027-03-01", "2027-03-05")).request.status).toBe("pending");
    // Ana's seeded pending request (Dec 21–31: 11 calendar days) is still decidable.
    const { request } = await decideLeaveRequest(
      { userId: ben, role: "manager" },
      "20000000-0000-4000-8000-000000000001",
      { decision: "approve" },
      { store: b.decide, notifier },
    );
    expect(request.status).toBe("approved");
  });
});

describe("postgres only — the database enforces and audits it", () => {
  beforeEach(async () => {
    await postgres();
  });

  it("AC1: range checks refuse raw SQL too; AC2: a raw SQL change is audited; history is append-only", async () => {
    await expect(
      db.query(
        `insert into app_settings (key, value, updated_by) values ('max_request_days', '400', $1)`,
        [carla],
      ),
    ).rejects.toMatchObject({ code: "23514", constraint: "app_settings_max_request_days_range" });
    await expect(
      db.query(`insert into app_settings (key, value) values ('max_request_days', '30')`),
    ).rejects.toMatchObject({ constraint: "app_settings_hr_setting_attributed" });

    await db.query(
      `update app_settings set value = '9', updated_by = $1 where key = 'resolution_response_days'`,
      [carla],
    );
    const [row] = (
      await db.query<{ old_value: unknown; new_value: unknown; changed_by: string }>(
        `select old_value, new_value, changed_by from app_setting_changes
          where key = 'resolution_response_days' order by changed_at desc limit 1`,
      )
    ).rows;
    expect(row).toEqual({ old_value: 3, new_value: 9, changed_by: carla });

    await expect(db.query(`update app_setting_changes set new_value = '1'`)).rejects.toMatchObject({
      code: "23001",
      constraint: "app_setting_changes_append_only",
    });
    await expect(db.query(`delete from app_setting_changes`)).rejects.toMatchObject({
      constraint: "app_setting_changes_append_only",
    });
  });

  it("TASK-063: the database accepts only 0 or 1 for the two-step switch, and names who set it", async () => {
    for (const bad of ["2", "-1", "0.5", '"1"', "true"]) {
      await expect(
        db.query(
          `insert into app_settings (key, value, updated_by) values ('two_step_available', $1::jsonb, $2)`,
          [bad, carla],
        ),
        bad,
      ).rejects.toMatchObject({
        code: "23514",
        constraint: "app_settings_two_step_available_range",
      });
    }
    await expect(
      db.query(`insert into app_settings (key, value) values ('two_step_available', '1')`),
    ).rejects.toMatchObject({ constraint: "app_settings_hr_setting_attributed" });
    await db.query(
      `insert into app_settings (key, value, updated_by) values ('two_step_available', '1', $1)`,
      [carla],
    );
    const [row] = (
      await db.query<{ old_value: unknown; new_value: unknown; changed_by: string }>(
        `select old_value, new_value, changed_by from app_setting_changes
          where key = 'two_step_available' order by changed_at desc limit 1`,
      )
    ).rows;
    expect(row).toEqual({ old_value: null, new_value: 1, changed_by: carla });
  });

  it("an existing request longer than a lowered maximum stays valid; a new one is refused by the trigger", async () => {
    await db.query(
      `insert into app_settings (key, value, updated_by) values ('max_request_days', '5', $1)`,
      [carla],
    );
    await db.query(
      `update leave_requests set reason = 'Still valid' where id = '20000000-0000-4000-8000-000000000001'`,
    );
    await expect(
      db.query(
        `insert into leave_requests (user_id, leave_type_id, start_date, end_date, reason, days, day_count_rule)
         values ($1, $2, $3, $4, 'Too long', 7, 'calendar')`,
        [ana, LEAVE_TYPE_IDS.Unpaid, future("2027-05-03"), future("2027-05-09")],
      ),
    ).rejects.toMatchObject({ code: "23514", constraint: "leave_requests_max_length" });
  });
});
