import type { PGlite } from "@electric-sql/pglite";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { isAppError } from "@/lib/api/errors";
import { mockAuthProvider } from "@/lib/auth/provider";
import { USER_IDS } from "@/lib/data/mock/fixtures";
import { mockDb, resetMockDb } from "@/lib/data/mock/store";
import { toAppError } from "@/lib/db/errors";
import { memoryIdentityChangeStore } from "@/lib/identity-changes/memory-store";
import { createPostgresIdentityChangeStore } from "@/lib/identity-changes/postgres-store";
import {
  cancelIdentityChange,
  confirmEmailChangeLink,
  decideIdentityChange,
  DEMO_EMAIL_MESSAGE,
  NO_DECIDER_MESSAGE,
  listIdentityEvents,
  listIdentityQueue,
  listMyIdentityChanges,
  overrideName,
  reconcileSignInEmail,
  requestIdentityChange,
  sendEmailConfirmation,
} from "@/lib/identity-changes/service";
import type { IdentityChangeStore } from "@/lib/identity-changes/store";
import { memoryUserAdminStore } from "@/lib/users/memory-store";
import { createPostgresUserAdminStore } from "@/lib/users/postgres-store";
import type { UserAdminStore } from "@/lib/users/store";
import { fakeJar, fakeSupabaseProvider, type FakeProvider } from "../auth/fake-provider";
import { closeAfterEachTest, createTestDb } from "../db/helpers";

/**
 * TASK-045 (US-20) — identity changes on BOTH stores:
 *  AC1 the email changes only after HR approval AND provider confirmation (matched by identity);
 *  AC2 HR's queue; AC3 rejection changes nothing and notifies; AC4 names: reason + HR approval,
 *  or an HR override with a reason, never your own; AC7 events + notifications.
 * Seed: Carla is the only HR Admin; Ana is an employee.
 */
const { carla, ben, ana } = USER_IDS;
const HR = { userId: carla, role: "hr_admin" as const };
const ANA = { userId: ana, role: "employee" as const, email: "ana.reyes@leavetrack.test" };
const ANA_NOW = { firstName: "Ana", lastName: "Reyes", name: "Ana Reyes" };
const ANA_AUTH = "30000000-0000-4000-8000-000000000101";
const NEW_EMAIL = "ana.cruz@leavetrack.test";

type Backend = {
  store: IdentityChangeStore;
  users: UserAdminStore;
  notifications: () => Promise<{ recipient: string; type: string }[]>;
  db?: PGlite;
};
const track = closeAfterEachTest();

async function postgres(): Promise<Backend> {
  const made = await createTestDb();
  const db = track(made.db);
  return {
    store: createPostgresIdentityChangeStore(made.sql),
    users: createPostgresUserAdminStore(made.sql),
    notifications: async () =>
      (
        await db.query<{ recipient: string; type: string }>(
          `select recipient_id recipient, type from notifications order by created_at`,
        )
      ).rows,
    db,
  };
}
async function memory(): Promise<Backend> {
  resetMockDb();
  return {
    store: memoryIdentityChangeStore,
    users: memoryUserAdminStore,
    notifications: async () =>
      mockDb.notifications.map((n) => ({ recipient: n.recipientId, type: n.type })),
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
  return { status: known!.status, message: known!.message };
}

describe.each<[string, () => Promise<Backend>]>([
  ["postgres", postgres],
  ["memory", memory],
])("%s store — identity changes (TASK-045)", (_name, make) => {
  let b: Backend;
  let provider: FakeProvider;
  beforeEach(async () => {
    b = await make();
    provider = fakeSupabaseProvider();
    provider.currentProviderUser.mockResolvedValue(ANA_AUTH);
  });
  const deps = () => ({ store: b.store, provider });
  const user = async (id: string) => (await b.users.getUser(id))!;
  const linkDeps = () => ({
    store: b.store,
    provider,
    io: { getAll: () => [], setAll: () => {} },
    findUserByAuthUserId: async (authUserId: string) =>
      authUserId === ANA_AUTH ? user(ana) : null,
  });

  it("AC1/AC2: email — request → HR queue → approve → send link → confirm; changes only at the end", async () => {
    const r = await requestIdentityChange(
      ANA,
      ANA_NOW,
      { kind: "email", newEmail: NEW_EMAIL },
      deps(),
    );
    expect((await listIdentityQueue(HR, deps())).map((q) => [q.id, q.status])).toEqual([
      [r.id, "pending"],
    ]);
    // Not yet: a link before approval changes nothing.
    provider.confirmEmailChange.mockResolvedValue({
      ok: true,
      authUserId: ANA_AUTH,
      email: NEW_EMAIL,
    });
    expect(await confirmEmailChangeLink("t", linkDeps())).toBe("invalid");
    expect((await user(ana)).email).toBe(ANA.email);

    await decideIdentityChange(HR, r.id, { decision: "approve" }, deps());
    expect((await user(ana)).email).toBe(ANA.email); // approved, not confirmed
    await sendEmailConfirmation(ANA, r.id, { ...deps(), io: linkDeps().io });
    expect(provider.requestEmailChange).toHaveBeenCalledWith(expect.anything(), {
      newEmail: NEW_EMAIL,
      expectAuthUserId: ANA_AUTH,
    });
    // Double confirmation: the first link leaves the provider on the old address.
    provider.confirmEmailChange.mockResolvedValueOnce({
      ok: true,
      authUserId: ANA_AUTH,
      email: ANA.email,
    });
    expect(await confirmEmailChangeLink("t1", linkDeps())).toBe("pending-other");
    expect((await user(ana)).email).toBe(ANA.email);
    expect(await confirmEmailChangeLink("t2", linkDeps())).toBe("confirmed");
    expect((await user(ana)).email).toBe(NEW_EMAIL);
    expect((await listMyIdentityChanges(ANA, deps()))[0]!.status).toBe("confirmed");
    expect(await listIdentityQueue(HR, deps())).toEqual([]);
    // AC7: every step recorded and notified.
    expect((await listIdentityEvents(HR, deps())).map((e) => e.action).reverse()).toEqual([
      "requested",
      "approved",
      "confirmation_sent",
      "confirmed",
    ]);
    expect((await b.notifications()).map((n) => [n.recipient, n.type])).toEqual([
      [carla, "identity_change.requested"],
      [ana, "identity_change.decided"],
      [ana, "identity_change.applied"],
    ]);
  });

  it("AC1: a link for another identity, or an address that wasn't approved, changes nothing", async () => {
    const r = await requestIdentityChange(
      ANA,
      ANA_NOW,
      { kind: "email", newEmail: NEW_EMAIL },
      deps(),
    );
    await decideIdentityChange(HR, r.id, { decision: "approve" }, deps());
    provider.confirmEmailChange.mockResolvedValue({
      ok: true,
      authUserId: "someone-else",
      email: NEW_EMAIL,
    });
    expect(await confirmEmailChangeLink("t", linkDeps())).toBe("invalid");
    provider.confirmEmailChange.mockResolvedValue({
      ok: true,
      authUserId: ANA_AUTH,
      email: "other@leavetrack.test",
    });
    expect(await confirmEmailChangeLink("t", linkDeps())).toBe("invalid");
    provider.confirmEmailChange.mockResolvedValue({ ok: false });
    expect(await confirmEmailChangeLink("t", linkDeps())).toBe("invalid");
    expect((await user(ana)).email).toBe(ANA.email);
  });

  it("AC1: sign-in reconciles a confirmed-but-unsynced email only when it was approved", async () => {
    await reconcileSignInEmail(await user(ana), NEW_EMAIL, b.store);
    expect((await user(ana)).email).toBe(ANA.email);
    const r = await requestIdentityChange(
      ANA,
      ANA_NOW,
      { kind: "email", newEmail: NEW_EMAIL },
      deps(),
    );
    await decideIdentityChange(HR, r.id, { decision: "approve" }, deps());
    await reconcileSignInEmail(await user(ana), NEW_EMAIL.toUpperCase(), b.store);
    expect((await user(ana)).email).toBe(NEW_EMAIL);
  });

  it("D4: an approval not confirmed within 7 days expires", async () => {
    const r = await requestIdentityChange(
      ANA,
      ANA_NOW,
      { kind: "email", newEmail: NEW_EMAIL },
      deps(),
    );
    await decideIdentityChange(HR, r.id, { decision: "approve" }, deps());
    const later = () => new Date(Date.now() + 8 * 24 * 60 * 60 * 1000);
    expect(
      (
        await failure(
          sendEmailConfirmation(ANA, r.id, { ...deps(), io: linkDeps().io, now: later }),
        )
      ).message,
    ).toMatch(/expired after 7 days/);
    expect((await listMyIdentityChanges(ANA, deps()))[0]!.status).toBe("expired");
    // A new request is possible again.
    await requestIdentityChange(ANA, ANA_NOW, { kind: "email", newEmail: NEW_EMAIL }, deps());
  });

  it("AC3: a rejection needs a reason, changes nothing and notifies the person", async () => {
    const r = await requestIdentityChange(
      ANA,
      ANA_NOW,
      { kind: "name", firstName: "Ana", lastName: "Cruz", reason: "Married in November" },
      deps(),
    );
    expect(
      (await failure(decideIdentityChange(HR, r.id, { decision: "reject", reason: "" }, deps())))
        .status,
    ).toBe(400);
    await decideIdentityChange(
      HR,
      r.id,
      { decision: "reject", reason: "Please attach the certificate" },
      deps(),
    );
    expect((await user(ana)).name).toBe("Ana Reyes");
    const mine = (await listMyIdentityChanges(ANA, deps()))[0]!;
    expect(mine).toMatchObject({
      status: "rejected",
      decisionReason: "Please attach the certificate",
      decidedByName: "Carla Diaz",
    });
    expect((await b.notifications()).at(-1)).toEqual({
      recipient: ana,
      type: "identity_change.decided",
    });
    // Decided requests can't be decided again.
    expect(
      (await failure(decideIdentityChange(HR, r.id, { decision: "approve" }, deps()))).status,
    ).toBe(409);
  });

  it("AC4: a name change needs a reason; HR approval applies it (audited with the reason)", async () => {
    expect(
      (
        await failure(
          requestIdentityChange(
            ANA,
            ANA_NOW,
            { kind: "name", firstName: "Ana", lastName: "Cruz", reason: "" },
            deps(),
          ),
        )
      ).status,
    ).toBe(400);
    const r = await requestIdentityChange(
      ANA,
      ANA_NOW,
      { kind: "name", firstName: "Ana Maria", lastName: "Cruz", reason: "Married in November" },
      deps(),
    );
    // One open request per kind.
    expect(
      (
        await failure(
          requestIdentityChange(
            ANA,
            ANA_NOW,
            { kind: "name", firstName: "A", lastName: "B", reason: "again" },
            deps(),
          ),
        )
      ).status,
    ).toBe(409);
    await decideIdentityChange(HR, r.id, { decision: "approve" }, deps());
    expect(await user(ana)).toMatchObject({
      name: "Ana Maria Cruz",
      firstName: "Ana Maria",
      lastName: "Cruz",
    });
    const audit = (await b.users.listEvents(10)).find(
      (e) => e.userId === ana && e.action === "name_changed",
    );
    expect(audit).toMatchObject({
      oldValue: "Ana Reyes",
      newValue: "Ana Maria Cruz",
      reason: "Married in November",
      actorName: "Carla Diaz",
    });
  });

  it("AC4: the only HR Admin can't ask (nobody could decide it); with an HR peer the request waits for them", async () => {
    const carlaSelf = { userId: carla, email: "carla.diaz@leavetrack.test" };
    const carlaNow = { firstName: "Carla", lastName: "Diaz", name: "Carla Diaz" };
    const ask = {
      kind: "name",
      firstName: "Carla",
      lastName: "Diaz-Ortiz",
      reason: "Legal name change",
    };
    expect(await failure(requestIdentityChange(carlaSelf, carlaNow, ask, deps()))).toEqual({
      status: 409,
      message: NO_DECIDER_MESSAGE,
    });
    await b.users.update({ id: ben, role: "hr_admin", actorId: carla });
    const own = await requestIdentityChange(carlaSelf, carlaNow, ask, deps());
    expect(
      await failure(decideIdentityChange(HR, own.id, { decision: "approve" }, deps())),
    ).toMatchObject({ status: 403 });
    await decideIdentityChange(
      { userId: ben, role: "hr_admin" },
      own.id,
      { decision: "approve" },
      deps(),
    );
    expect((await user(carla)).name).toBe("Carla Diaz-Ortiz");
  });

  it("AC4: never your own — no self decision, no self override", async () => {
    await b.users.update({ id: ben, role: "hr_admin", actorId: carla });
    const own = await requestIdentityChange(
      { userId: carla, email: "carla.diaz@leavetrack.test" },
      { firstName: "Carla", lastName: "Diaz", name: "Carla Diaz" },
      { kind: "name", firstName: "Carla", lastName: "Diaz-Ortiz", reason: "Legal name change" },
      deps(),
    );
    expect(
      await failure(decideIdentityChange(HR, own.id, { decision: "approve" }, deps())),
    ).toMatchObject({ status: 403 });
    expect(
      (
        await failure(
          overrideName(
            HR,
            carla,
            { firstName: "C", lastName: "D", reason: "typo fix" },
            deps(),
            await user(carla),
          ),
        )
      ).status,
    ).toBe(403);
    // Only HR decides or overrides.
    expect(
      (
        await failure(
          decideIdentityChange(
            { userId: ben, role: "manager" },
            own.id,
            { decision: "approve" },
            deps(),
          ),
        )
      ).status,
    ).toBe(403);
  });

  it("AC4: HR override needs a reason; applied, audited and notified", async () => {
    expect(
      (
        await failure(
          overrideName(
            HR,
            ana,
            { firstName: "Ana", lastName: "Cruz", reason: "" },
            deps(),
            await user(ana),
          ),
        )
      ).status,
    ).toBe(400);
    await overrideName(
      HR,
      ana,
      { firstName: "Ana", lastName: "Cruz", reason: "Payroll record correction" },
      deps(),
      await user(ana),
    );
    expect((await user(ana)).name).toBe("Ana Cruz");
    expect((await b.users.listEvents(5)).find((e) => e.action === "name_changed")).toMatchObject({
      reason: "Payroll record correction",
      actorName: "Carla Diaz",
    });
    expect((await b.notifications()).at(-1)).toEqual({
      recipient: ana,
      type: "identity_change.applied",
    });
  });

  it("email rules: unique, not your current one, refused in demo sign-in; cancel your own", async () => {
    expect(
      (
        await failure(
          requestIdentityChange(
            ANA,
            ANA_NOW,
            { kind: "email", newEmail: "BEN.ORTIZ@leavetrack.test" },
            deps(),
          ),
        )
      ).status,
    ).toBe(409);
    expect(
      (
        await failure(
          requestIdentityChange(ANA, ANA_NOW, { kind: "email", newEmail: ANA.email }, deps()),
        )
      ).status,
    ).toBe(400);
    expect(
      await failure(
        requestIdentityChange(
          ANA,
          ANA_NOW,
          { kind: "email", newEmail: NEW_EMAIL },
          { ...deps(), provider: mockAuthProvider },
        ),
      ),
    ).toEqual({ status: 400, message: DEMO_EMAIL_MESSAGE });
    const r = await requestIdentityChange(
      ANA,
      ANA_NOW,
      { kind: "email", newEmail: NEW_EMAIL },
      deps(),
    );
    expect((await failure(cancelIdentityChange({ userId: ben }, r.id, deps()))).status).toBe(404);
    await cancelIdentityChange(ANA, r.id, deps());
    expect(await listIdentityQueue(HR, deps())).toEqual([]);
  });
});

describe("postgres only — the database enforces it", () => {
  it("transitions, never-own, one open request, append-only events; names split and derive", async () => {
    const made = await createTestDb();
    const db = track(made.db);
    const [u] = (
      await db.query<{ first_name: string; last_name: string }>(
        `select first_name, last_name from users where id = $1`,
        [ana],
      )
    ).rows;
    expect(u).toEqual({ first_name: "Ana", last_name: "Reyes" });
    await db.query(`update users set first_name = 'Ana  María', last_name = 'Cruz' where id = $1`, [
      ana,
    ]);
    expect(
      (await db.query<{ name: string }>(`select name from users where id = $1`, [ana])).rows[0]!
        .name,
    ).toBe("Ana  María Cruz");
    // The audit fires for first/last-only updates (raw SQL: actor is the system).
    const [ev] = (
      await db.query<{ action: string; actor_id: string | null }>(
        `select action, actor_id from user_admin_events where user_id = $1 order by seq desc limit 1`,
        [ana],
      )
    ).rows;
    expect(ev).toEqual({ action: "name_changed", actor_id: null });

    const [r] = (
      await db.query<{ id: string }>(
        `insert into identity_change_requests (user_id, kind, new_email) values ($1, 'email', 'x@leavetrack.test') returning id`,
        [ana],
      )
    ).rows;
    await expect(
      db.query(
        `insert into identity_change_requests (user_id, kind, new_email) values ($1, 'email', 'y@leavetrack.test')`,
        [ana],
      ),
    ).rejects.toMatchObject({ constraint: "identity_change_requests_one_open" });
    await expect(
      db.query(
        `update identity_change_requests set status = 'approved', decided_by = $2, decided_at = now() where id = $1`,
        [r!.id, ana],
      ),
    ).rejects.toMatchObject({ constraint: "identity_change_requests_not_own" });
    await expect(
      db.query(`update identity_change_requests set status = 'confirmed' where id = $1`, [r!.id]),
    ).rejects.toMatchObject({ constraint: "identity_change_requests_transition" });
    await expect(
      db.query(`delete from identity_change_requests where id = $1`, [r!.id]),
    ).rejects.toMatchObject({
      constraint: "identity_change_requests_transition",
    });
    await expect(
      db.query(
        `insert into identity_change_requests (user_id, kind, new_first_name, new_last_name) values ($1, 'name', 'A', 'B')`,
        [ben],
      ),
    ).rejects.toMatchObject({ constraint: "identity_change_requests_name_reason" });
    await db.query(
      `insert into identity_change_events (request_id, action) values ($1, 'requested')`,
      [r!.id],
    );
    await expect(db.query(`delete from identity_change_events`)).rejects.toMatchObject({
      constraint: "identity_change_events_append_only",
    });
  });
});

void vi;
void fakeJar;
