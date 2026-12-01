import type { PGlite } from "@electric-sql/pglite";
import { beforeEach, describe, expect, it } from "vitest";
import { isAppError } from "@/lib/api/errors";
import { fromCookieJar } from "@/lib/auth/cookie-io";
import { mockAuthProvider } from "@/lib/auth/provider";
import { SESSION_COOKIE } from "@/lib/auth/cookies";
import { getSessionSecret } from "@/lib/auth/session-secret";
import { verifySessionToken } from "@/lib/auth/session-token";
import { THROTTLED_MESSAGE } from "@/lib/auth/sign-in-throttle";
import { USER_IDS } from "@/lib/data/mock/fixtures";
import { mockDb, resetMockDb } from "@/lib/data/mock/store";
import { memoryProfileStore } from "@/lib/profile/memory-store";
import { createPostgresProfileStore } from "@/lib/profile/postgres-store";
import { changePassword, WRONG_PASSWORD_MESSAGE } from "@/lib/profile/service";
import { createMemoryRateLimitStore } from "@/lib/rate-limit/memory-store";
import { fakeJar, fakeSupabaseProvider, type FakeProvider } from "../auth/fake-provider";
import { closeAfterEachTest, createTestDb } from "../db/helpers";

/**
 * TASK-044 (US-20) — change your own password through the provider:
 *  AC1 the current password is required (re-authentication), rate-limited like sign-in, with one
 *      generic message; the new one follows the set-password rules;
 *  AC2 on success the provider signs out the OTHER sessions, users.sessions_valid_after is set,
 *      and THIS session is re-issued (still valid). getSession refusing the older sessions is in
 *      tests/auth/session.test.ts.
 */
const ANA = { userId: USER_IDS.ana, role: "employee" as const, email: "ana.reyes@leavetrack.test" };
const ANA_AUTH = "30000000-0000-4000-8000-000000000101";
const ok = {
  currentPassword: "old-password-123",
  password: "new-password-456",
  confirm: "new-password-456",
};

let provider: FakeProvider;
let jar: ReturnType<typeof fakeJar>;
let rateLimit: ReturnType<typeof createMemoryRateLimitStore>;

beforeEach(() => {
  resetMockDb();
  provider = fakeSupabaseProvider();
  provider.currentProviderUser.mockResolvedValue(ANA_AUTH);
  jar = fakeJar();
  rateLimit = createMemoryRateLimitStore();
});

const deps = (store = memoryProfileStore) => ({
  store,
  provider,
  io: fromCookieJar(jar),
  jar,
  rateLimit,
  ip: "203.0.113.7",
  secret: getSessionSecret(),
  idleSeconds: 1800,
});

async function failure(p: Promise<unknown>) {
  const e = await p.then(
    () => null,
    (err: unknown) => err,
  );
  expect(e, "expected a rejection").not.toBeNull();
  expect(isAppError(e), String(e)).toBe(true);
  return { status: (e as { status: number }).status, message: (e as Error).message };
}

describe("changePassword (TASK-044)", () => {
  it("AC1: a wrong current password is refused with one generic message; nothing changes", async () => {
    provider.changePassword.mockResolvedValue({ ok: false, reason: "wrong_password" });
    expect(await failure(changePassword(ANA, ok, deps()))).toEqual({
      status: 400,
      message: WRONG_PASSWORD_MESSAGE,
    });
    expect(provider.changePassword).toHaveBeenCalledWith(expect.anything(), {
      email: ANA.email,
      currentPassword: ok.currentPassword,
      newPassword: ok.password,
      expectAuthUserId: ANA_AUTH, // re-authentication must be the SAME identity
    });
    expect(mockDb.users.find((u) => u.id === ANA.userId)?.sessionsValidAfter).toBeUndefined();
    expect(jar.store.has(SESSION_COOKIE)).toBe(false);
  });

  it("AC1: guessing is rate-limited like sign-in — after 5 wrong attempts the provider isn't asked", async () => {
    provider.changePassword.mockResolvedValue({ ok: false, reason: "wrong_password" });
    for (let i = 0; i < 5; i++) await failure(changePassword(ANA, ok, deps()));
    provider.changePassword.mockClear();
    expect(await failure(changePassword(ANA, ok, deps()))).toEqual({
      status: 400,
      message: THROTTLED_MESSAGE,
    });
    expect(provider.changePassword).not.toHaveBeenCalled();
  });

  it.each([
    ["no current password", { ...ok, currentPassword: "" }, "Enter your current password."],
    ["a short new password", { ...ok, password: "short", confirm: "short" }, /at least 12/],
    ["a mismatched repeat", { ...ok, confirm: "something-else-1" }, "The passwords don't match."],
    [
      "the same password again",
      {
        currentPassword: "same-password-1",
        password: "same-password-1",
        confirm: "same-password-1",
      },
      /different from your current one/,
    ],
  ])("AC1: %s → 400 before the provider is asked", async (_label, input, message) => {
    const out = await failure(changePassword(ANA, input, deps()));
    expect(out.status).toBe(400);
    expect(out.message).toMatch(message);
    expect(provider.changePassword).not.toHaveBeenCalled();
  });

  it("AC2: success revokes the other sessions and re-issues this one (still valid, fresh)", async () => {
    provider.changePassword.mockResolvedValue({ ok: true, authUserId: ANA_AUTH });
    const before = Math.floor(Date.now() / 1000);
    await changePassword(ANA, ok, deps());
    const revokedAt = mockDb.users.find((u) => u.id === ANA.userId)?.sessionsValidAfter;
    expect(revokedAt).toBeTruthy();
    const token = jar.store.get(SESSION_COOKIE);
    const verified = verifySessionToken(token, getSessionSecret());
    expect(verified.ok).toBe(true);
    if (verified.ok) {
      expect(verified.claims).toMatchObject({ uid: ANA.userId, role: "employee", idl: 1800 });
      // Not refused by its own revocation: signed in at (or after) the cut-off second.
      expect(verified.claims.iat).toBeGreaterThanOrEqual(Math.floor(Date.parse(revokedAt!) / 1000));
      expect(verified.claims.iat).toBeGreaterThanOrEqual(before);
    }
  });

  it("a provider failure (not a wrong password) is a 409 and revokes nothing", async () => {
    provider.changePassword.mockResolvedValue({ ok: false, reason: "refused" });
    expect((await failure(changePassword(ANA, ok, deps()))).status).toBe(409);
    expect(mockDb.users.find((u) => u.id === ANA.userId)?.sessionsValidAfter).toBeUndefined();
  });

  it("demo sign-in (mock provider) refuses password changes", async () => {
    const out = await failure(changePassword(ANA, ok, { ...deps(), provider: mockAuthProvider }));
    expect(out).toEqual({
      status: 400,
      message: "Password changes aren't available with demo sign-in.",
    });
  });
});

describe("postgres — the revocation time is stored", () => {
  const track = closeAfterEachTest();
  let db: PGlite;

  it("users.sessions_valid_after is set by a successful change", async () => {
    const made = await createTestDb();
    db = track(made.db);
    provider.changePassword.mockResolvedValue({ ok: true, authUserId: ANA_AUTH });
    await changePassword(ANA, ok, deps(createPostgresProfileStore(made.sql)));
    const [row] = (
      await db.query<{ t: Date | null }>(`select sessions_valid_after t from users where id = $1`, [
        ANA.userId,
      ])
    ).rows;
    expect(row!.t).toBeInstanceOf(Date);
  });
});
