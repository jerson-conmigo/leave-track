import type { PGlite } from "@electric-sql/pglite";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { isAppError } from "@/lib/api/errors";
import { USER_IDS } from "@/lib/data/mock/fixtures";
import { mockRepository } from "@/lib/data/mock/repository";
import { resetMockDb } from "@/lib/data/mock/store";
import { createPostgresRepository } from "@/lib/data/postgres-repository";
import type { LeaveRepository } from "@/lib/data/repositories";
import { toAppError } from "@/lib/db/errors";
import { decideLeaveRequest } from "@/lib/leave-requests/decide";
import { memoryDecideStore } from "@/lib/leave-requests/memory-store";
import type { Notifier } from "@/lib/leave-requests/notifier";
import { createPostgresDecideStore } from "@/lib/leave-requests/postgres-store";
import type { DecideStore } from "@/lib/leave-requests/store";
import { memoryUserAdminStore } from "@/lib/users/memory-store";
import { createPostgresUserAdminStore } from "@/lib/users/postgres-store";
import {
  createUser,
  deactivateUser,
  listUsersForAdmin,
  reactivateUser,
  updateUser,
} from "@/lib/users/service";
import type { UserAdminStore } from "@/lib/users/store";
import { closeAfterEachTest, createTestDb } from "../db/helpers";

/**
 * TASK-043 (US-19) — user administration on BOTH stores:
 *  AC1 role / manager changes take effect on the person's next request (the session check is in
 *      tests/auth/session.test.ts; routing here);
 *  AC2 the last active HR Admin, self-demotion and manager cycles are refused;
 *  AC3 a deactivated manager's reports — and their pending approvals — move to the chosen
 *      manager; the deactivated person decides nothing (and can't sign in: session test);
 *  AC4 every change is recorded with its actor (raw SQL too, in Postgres).
 * Seed: Carla (HR) → Ben, Maya (managers); Ben → Ana, Jordan, Priya; Maya → Sam, Lena, Diego.
 */
const { carla, ben, maya, ana, jordan } = USER_IDS;
const HR = { userId: carla, role: "hr_admin" as const };
const ANA_PENDING = "20000000-0000-4000-8000-000000000001"; // Ana's pending Vacation
const notifier: Notifier = {
  leaveRequestSubmitted: vi.fn().mockResolvedValue(undefined),
  leaveRequestDecided: vi.fn().mockResolvedValue(undefined),
};

type Backend = { store: UserAdminStore; decide: DecideStore; repo: LeaveRepository };
let db: PGlite;
const track = closeAfterEachTest();

async function postgres(): Promise<Backend> {
  const made = await createTestDb();
  db = track(made.db);
  return {
    store: createPostgresUserAdminStore(made.sql),
    decide: createPostgresDecideStore(made.sql),
    repo: createPostgresRepository(made.sql),
  };
}
async function memory(): Promise<Backend> {
  resetMockDb();
  return { store: memoryUserAdminStore, decide: memoryDecideStore, repo: mockRepository };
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
])("%s store — user administration (TASK-043)", (_name, make) => {
  let b: Backend;
  beforeEach(async () => {
    b = await make();
  });
  const deps = () => ({ store: b.store });
  const decide = (who: { userId: string; role: "manager" | "hr_admin" }, id = ANA_PENDING) =>
    decideLeaveRequest(who, id, { decision: "approve" }, { store: b.decide, notifier });

  it("HR adds a person (unlinked until invited); the email must be unique; HR only", async () => {
    const { user } = await createUser(
      HR,
      {
        firstName: "Nina",
        lastName: "Park",
        email: "nina.park@leavetrack.test",
        role: "employee",
        managerId: ben,
      },
      deps(),
    );
    expect(user).toMatchObject({ name: "Nina Park", managerId: ben, isActive: true });
    const listed = (await listUsersForAdmin(HR, deps())).users.find((u) => u.id === user.id);
    expect(listed).toMatchObject({ linked: false, managerName: "Ben Ortiz" });
    expect(
      (
        await failure(
          createUser(
            HR,
            {
              firstName: "Dup",
              email: "ANA.REYES@leavetrack.test",
              role: "employee",
              managerId: ben,
            },
            deps(),
          ),
        )
      ).status,
    ).toBe(409);
    expect((await failure(listUsersForAdmin({ role: "manager" }, deps()))).status).toBe(403);
  });

  it("AC1: a manager change routes the next decision to the new manager", async () => {
    await updateUser(HR, ana, { managerId: maya }, deps());
    expect((await failure(decide({ userId: ben, role: "manager" }))).status).toBe(403);
    expect((await decide({ userId: maya, role: "manager" })).request.status).toBe("approved");
  });

  it("AC2: the last active HR Admin, self-demotion and manager cycles are refused", async () => {
    // Carla is the only HR Admin: she can't demote herself (self) …
    expect(await failure(updateUser(HR, carla, { role: "manager" }, deps()))).toMatchObject({
      status: 403,
      message: "You can't change your own role.",
    });
    // … and nobody else can leave the organisation without an active HR Admin.
    await updateUser(HR, ben, { role: "hr_admin" }, deps());
    const BEN_HR = { userId: ben, role: "hr_admin" as const };
    await updateUser(BEN_HR, carla, { role: "manager" }, deps()); // fine: Ben is still HR
    expect(await failure(updateUser(HR, ben, { role: "manager" }, deps()))).toMatchObject({
      status: 409,
      message: "There must be at least one active HR Admin.",
    });
    // Cycles. Ben's manager is Carla: Carla → Ben would be a 2-step loop; with Ana promoted
    // (Ana → Ben → Carla), Carla → Ana would be a 3-step loop. Both refused.
    const loop = { status: 400, message: "That manager would create a loop of managers." };
    expect(await failure(updateUser(BEN_HR, carla, { managerId: ben }, deps()))).toMatchObject(
      loop,
    );
    await updateUser(BEN_HR, ana, { role: "manager" }, deps());
    expect(await failure(updateUser(BEN_HR, carla, { managerId: ana }, deps()))).toMatchObject(
      loop,
    );
  });

  it("AC2: an employee can't be a manager; someone who manages people can't become an employee", async () => {
    expect(await failure(updateUser(HR, jordan, { managerId: ana }, deps()))).toMatchObject({
      status: 400,
      message: "Choose an active manager or HR Admin.",
    });
    expect(await failure(updateUser(HR, ben, { role: "employee" }, deps()))).toMatchObject({
      status: 409,
    });
  });

  it("AC3: deactivating a manager moves their reports and pending approvals; they decide nothing; reactivation restores", async () => {
    expect(await failure(deactivateUser(HR, ben, {}, deps()))).toMatchObject({
      status: 400,
      message: "Choose who Ben Ortiz's 3 reports move to.",
    });
    await deactivateUser(HR, ben, { reassignTo: maya }, deps());
    const people = (await listUsersForAdmin(HR, deps())).users;
    expect(people.find((u) => u.id === ben)).toMatchObject({ isActive: false, activeReports: 0 });
    expect(people.find((u) => u.id === ana)?.managerId).toBe(maya);
    // Ana's pending request now waits for Maya; Ben (deactivated) can't decide anything.
    expect((await failure(decide({ userId: ben, role: "manager" }))).status).toBe(403);
    expect((await decide({ userId: maya, role: "manager" })).request.status).toBe("approved");
    // A deactivated person can't be chosen as a manager.
    expect((await failure(updateUser(HR, jordan, { managerId: ben }, deps()))).status).toBe(400);
    await reactivateUser(HR, ben, deps());
    expect((await listUsersForAdmin(HR, deps())).users.find((u) => u.id === ben)?.isActive).toBe(
      true,
    );
  });

  it("AC2/AC3: you can't deactivate yourself, or the last active HR Admin", async () => {
    expect((await failure(deactivateUser(HR, carla, {}, deps()))).status).toBe(403);
    await updateUser(HR, maya, { role: "hr_admin" }, deps());
    await deactivateUser({ userId: maya, role: "hr_admin" }, carla, { reassignTo: maya }, deps());
    expect(await failure(deactivateUser(HR, maya, { reassignTo: carla }, deps()))).toMatchObject({
      status: 409,
    }); // Carla is deactivated: Maya is the last HR Admin
  });

  it("AC4: each change is recorded — who, what, from → to — newest first", async () => {
    await updateUser(HR, jordan, { role: "manager" }, deps());
    await updateUser(HR, jordan, { managerId: maya }, deps());
    await deactivateUser(HR, jordan, {}, deps());
    // (Postgres also holds the seed's own "created" rows — actor: the system.)
    const events = (await listUsersForAdmin(HR, deps())).events.filter(
      (e) => e.userId === jordan && e.actorId === carla,
    );
    expect(events.map((e) => [e.action, e.oldValue, e.newValue, e.actorName])).toEqual([
      ["deactivated", true, false, "Carla Diaz"],
      ["manager_changed", ben, maya, "Carla Diaz"],
      ["role_changed", "employee", "manager", "Carla Diaz"],
    ]);
  });
});

describe("postgres only — the database enforces and audits it", () => {
  beforeEach(async () => {
    await postgres();
  });

  it("guards hold with the service bypassed; a raw SQL change is audited (actor: system)", async () => {
    await expect(
      db.query(`update users set role = 'manager' where id = $1`, [carla]),
    ).rejects.toMatchObject({ code: "23514", constraint: "users_last_hr_admin" });
    await expect(
      db.query(`update users set manager_id = $2 where id = $1`, [carla, ana]),
    ).rejects.toMatchObject({ constraint: "users_manager_cycle" });
    await expect(
      db.query(`update users set is_active = false where id = $1`, [ben]),
    ).rejects.toMatchObject({ constraint: "users_manager_has_reports" });
    await expect(
      db.query(`update users set manager_id = id where id = $1`, [ana]),
    ).rejects.toMatchObject({ constraint: "users_not_own_manager" });

    await db.query(`update users set manager_id = $2 where id = $1`, [ana, maya]);
    const [row] = (
      await db.query<{ action: string; actor_id: string | null; new_value: unknown }>(
        `select action, actor_id, new_value from user_admin_events
          where user_id = $1 order by seq desc limit 1`,
        [ana],
      )
    ).rows;
    expect(row).toEqual({ action: "manager_changed", actor_id: null, new_value: maya });
    await expect(db.query(`delete from user_admin_events`)).rejects.toMatchObject({
      constraint: "user_admin_events_append_only",
    });
  });

  it("can_decide: a deactivated decider decides nothing", async () => {
    await db.query(`update users set manager_id = $2 where manager_id = $1`, [maya, ben]);
    await db.query(`update users set is_active = false where id = $1`, [maya]);
    const r = await db.query<{ ok: boolean }>(`select public.can_decide($1, $2) ok`, [
      maya,
      USER_IDS.sam,
    ]);
    expect(r.rows[0]!.ok).toBe(false);
  });
});
