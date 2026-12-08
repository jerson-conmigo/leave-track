import { beforeEach, describe, expect, it, vi } from "vitest";
import { USER_IDS } from "@/lib/data/mock/fixtures";
import { mockDb, resetMockDb } from "@/lib/data/mock/store";
import { memoryMfaAuditStore, memoryMfaTargetStore } from "@/lib/mfa/memory-store";
import {
  createPostgresMfaAuditStore,
  createPostgresMfaTargetStore,
} from "@/lib/mfa/postgres-store";
import { type MfaResetDeps, resetAuthenticator } from "@/lib/mfa/service";
import { closeAfterEachTest, createTestDb } from "./db/helpers";

/**
 * TASK-064 (US-14) — an HR Admin resets someone else's lost authenticator.
 *  AC1 from the app · AC2 audited with the HR actor, person notified and signed out everywhere ·
 *  AC4 never your own, only HR Admins.  (AC3 — the key — is tests/security-conventions.test.ts.)
 */
const HR = { userId: USER_IDS.carla, role: "hr_admin" as const };
const TARGET = USER_IDS.ana;
const TARGET_AUTH = "30000000-0000-4000-8000-0000000000aa";

function deps(over: Partial<MfaResetDeps> = {}): MfaResetDeps & {
  listFactors: ReturnType<typeof vi.fn>;
  deleteFactor: ReturnType<typeof vi.fn>;
} {
  return {
    providerName: "supabase",
    targets: memoryMfaTargetStore,
    audit: memoryMfaAuditStore,
    listFactors: vi.fn(async () => [{ id: "f1" }, { id: "f2" }]),
    deleteFactor: vi.fn(async () => {}),
    ...over,
  } as never;
}

beforeEach(() => {
  resetMockDb();
  mockDb.authLinks.push({ authUserId: TARGET_AUTH, userId: TARGET });
});

describe("resetAuthenticator", () => {
  it("removes every app, audits with the HR Admin as actor, notifies and signs the person out", async () => {
    const d = deps();
    const before = mockDb.users.find((u) => u.id === TARGET)!.sessionsValidAfter;
    expect(await resetAuthenticator(HR, TARGET, d)).toEqual({ removed: 2 });
    expect(d.deleteFactor.mock.calls).toEqual([
      [TARGET_AUTH, "f1"],
      [TARGET_AUTH, "f2"],
    ]);
    expect(mockDb.userAdminEvents.at(-1)).toMatchObject({
      userId: TARGET,
      actorId: HR.userId,
      action: "mfa_reset",
    });
    expect(mockDb.notifications.some((n) => n.type === "security.mfa_changed")).toBe(true);
    expect(mockDb.users.find((u) => u.id === TARGET)!.sessionsValidAfter).not.toBe(before);
  });

  it.each([
    ["an Employee", { userId: USER_IDS.ana, role: "employee" as const }, TARGET],
    ["a Manager", { userId: USER_IDS.ben, role: "manager" as const }, TARGET],
  ])("%s is refused (AC4) and nothing changes", async (_l, me, target) => {
    const d = deps();
    await expect(resetAuthenticator(me, target, d)).rejects.toMatchObject({ code: "FORBIDDEN" });
    expect(d.listFactors).not.toHaveBeenCalled();
    expect(mockDb.userAdminEvents.some((e) => e.action === "mfa_reset")).toBe(false);
  });

  it("an HR Admin cannot reset their own (AC4)", async () => {
    const d = deps();
    await expect(resetAuthenticator(HR, HR.userId, d)).rejects.toMatchObject({
      code: "FORBIDDEN",
    });
    expect(d.deleteFactor).not.toHaveBeenCalled();
  });

  it("refuses the demo sign-in, an unknown user and an unlinked user", async () => {
    await expect(
      resetAuthenticator(HR, TARGET, deps({ providerName: "mock" })),
    ).rejects.toMatchObject({ code: "VALIDATION_ERROR" });
    await expect(
      resetAuthenticator(HR, "00000000-0000-4000-8000-00000000ffff", deps()),
    ).rejects.toMatchObject({ code: "NOT_FOUND" });
    await expect(resetAuthenticator(HR, "not-a-uuid", deps())).rejects.toMatchObject({
      code: "NOT_FOUND",
    });
    mockDb.authLinks.length = 0;
    const d = deps();
    await expect(resetAuthenticator(HR, TARGET, d)).rejects.toMatchObject({ code: "CONFLICT" });
    expect(d.listFactors).not.toHaveBeenCalled();
  });

  it("a provider failure stops before anything is recorded or signed out", async () => {
    const d = deps({ deleteFactor: vi.fn(async () => Promise.reject(new Error("refused"))) });
    await expect(resetAuthenticator(HR, TARGET, d)).rejects.toThrow("refused");
    expect(mockDb.userAdminEvents.some((e) => e.action === "mfa_reset")).toBe(false);
  });
});

describe("postgres — the reset is one transaction (AC2)", () => {
  const track = closeAfterEachTest();

  it("signs the person out, audits with the HR actor and notifies together", async () => {
    const { db, sql } = await createTestDb();
    track(db);
    const store = createPostgresMfaAuditStore(sql);
    await store.record({ userId: TARGET, actorId: HR.userId, change: "reset" });
    const user = await db.query<{ t: Date | null }>(
      `select sessions_valid_after t from users where id = $1`,
      [TARGET],
    );
    expect(user.rows[0]!.t).toBeInstanceOf(Date);
    const events = await db.query<{ actor_id: string }>(
      `select actor_id from user_admin_events where user_id = $1 and action = 'mfa_reset'`,
      [TARGET],
    );
    expect(events.rows).toEqual([{ actor_id: HR.userId }]);
    const notes = await db.query(
      `select 1 from notifications where recipient_id = $1 and type = 'security.mfa_changed'`,
      [TARGET],
    );
    expect(notes.rows).toHaveLength(1);
    const found = await createPostgresMfaTargetStore(sql).findTarget(TARGET);
    expect(found?.id).toBe(TARGET);
  });

  it("an enrolment does NOT sign anyone out", async () => {
    const { db, sql } = await createTestDb();
    track(db);
    await createPostgresMfaAuditStore(sql).record({
      userId: TARGET,
      actorId: TARGET,
      change: "enrolled",
    });
    const user = await db.query<{ t: Date | null }>(
      `select sessions_valid_after t from users where id = $1`,
      [TARGET],
    );
    expect(user.rows[0]!.t).toBeNull();
  });
});
