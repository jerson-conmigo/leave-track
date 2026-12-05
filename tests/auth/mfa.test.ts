import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { SESSION_COOKIE } from "@/lib/auth/cookies";
import { requiresTotp, totpSatisfied } from "@/lib/auth/mfa-policy";
import { NO_PROVIDER_SESSION, type ProviderState } from "@/lib/auth/provider";
import { USER_IDS } from "@/lib/data/mock/fixtures";
import { mockDb, resetMockDb } from "@/lib/data/mock/store";
import { memoryMfaAuditStore } from "@/lib/mfa/memory-store";
import {
  completeSignInStep,
  confirmAuthenticatorEnrolment,
  LAST_FACTOR_MESSAGE,
  NOT_ALLOWED_MESSAGE,
  removeAuthenticator,
  startAuthenticatorEnrolment,
  turnOffTwoStep,
  WRONG_CODE_MESSAGE,
} from "@/lib/mfa/service";
import { memoryRateLimitStore } from "@/lib/rate-limit/memory-store";
import { fakeJar, fakeSupabaseProvider, type FakeProvider } from "./fake-provider";

/**
 * TASK-046 (US-14) — two-step verification.
 *  AC1: an HR Admin never has a session without a verified authenticator code — enforced by
 *       getSession on EVERY request, whichever path minted the session; no app session is minted
 *       before the code (password, emailed code, password set from a link).
 *  AC2: the set-up is a QR code (provider) + first code; recovery = second app or HR reset.
 *  Every change is audited and notified; wrong codes share the sign-in throttle.
 */
const state = vi.hoisted(() => ({ provider: null as unknown, jar: null as unknown }));
vi.mock("@/lib/auth/provider", async (orig) => ({
  ...(await orig<typeof import("@/lib/auth/provider")>()),
  getAuthProvider: () => state.provider,
}));
vi.mock("next/headers", () => ({
  cookies: async () => state.jar,
  headers: async () => new Headers(),
}));
vi.mock("next/navigation", () => ({
  redirect: (url: string) => {
    throw new Error(`REDIRECT ${url}`);
  },
}));
vi.mock("react", async (orig) => ({
  ...(await orig<typeof import("react")>()),
  cache: (fn: unknown) => fn,
}));

const { getSession } = await import("@/lib/auth/session");
const { passwordLoginAction } = await import("@/app/(public)/login/actions");
const { setPasswordAction } = await import("@/app/(public)/auth/set-password/actions");
const { repository } = await import("@/lib/data/repositories");

const CARLA_AUTH = "30000000-0000-4000-8000-000000000001"; // HR Admin
const ANA_AUTH = "30000000-0000-4000-8000-000000000101"; // Employee
const FACTOR = "40000000-0000-4000-8000-000000000001";
const FACTOR_2 = "40000000-0000-4000-8000-000000000002";

let provider: FakeProvider;
let jar: ReturnType<typeof fakeJar>;

const live = (
  authUserId: string,
  aal: "aal1" | "aal2",
  hasVerifiedFactor: boolean,
): ProviderState => ({
  authUserId,
  aal,
  hasVerifiedFactor,
});
const form = (fields: Record<string, string>) => {
  const fd = new FormData();
  for (const [k, v] of Object.entries(fields)) fd.set(k, v);
  return fd;
};
const redirectOf = async (p: Promise<unknown>) =>
  p.then(
    (v) => ({ returned: v }),
    (e: Error) => ({ redirect: e.message.replace(/^REDIRECT /, "") }),
  );
const stepDeps = () => ({
  provider,
  io: { getAll: () => [], setAll: () => {} },
  jar,
  audit: memoryMfaAuditStore,
  rateLimit: memoryRateLimitStore,
  ip: "local",
  secret: "test-secret-at-least-32-characters-long!!",
  idleSeconds: 1800,
  findByAuthUserId: (id: string) => repository.getUserByAuthUserId(id),
});

beforeEach(() => {
  resetMockDb();
  memoryRateLimitStore.clear();
  mockDb.authLinks.push(
    { authUserId: CARLA_AUTH, userId: USER_IDS.carla },
    { authUserId: ANA_AUTH, userId: USER_IDS.ana },
  );
  provider = fakeSupabaseProvider();
  jar = fakeJar();
  state.provider = provider;
  state.jar = jar;
});
afterEach(() => resetMockDb());

describe("the rule (lib/auth/mfa-policy.ts)", () => {
  it.each([
    ["hr_admin", "aal1", false, true, false],
    ["hr_admin", "aal1", true, true, false],
    ["hr_admin", "aal2", true, true, true],
    ["employee", "aal1", false, false, true],
    ["employee", "aal1", true, true, false],
    ["employee", "aal2", true, true, true],
    ["manager", "aal1", false, false, true],
  ] as const)("%s at %s, app=%s → required %s, satisfied %s", (role, aal, has, req, ok) => {
    expect(requiresTotp(role, { hasVerifiedFactor: has })).toBe(req);
    expect(totpSatisfied(role, live("x", aal, has))).toBe(ok);
  });
});

describe("getSession enforces it on every request (AC1)", () => {
  const signedInAs = (uid: string, role: "employee" | "hr_admin") =>
    jar.set(SESSION_COOKIE, provider.createSessionToken({ id: uid, role }));

  it("an HR Admin whose provider session is aal1 has NO session — even with a valid app token", async () => {
    signedInAs(USER_IDS.carla, "hr_admin");
    provider.currentProviderState.mockResolvedValue(live(CARLA_AUTH, "aal1", true));
    expect(await getSession()).toBeNull();
    provider.currentProviderState.mockResolvedValue(live(CARLA_AUTH, "aal1", false));
    expect(await getSession()).toBeNull(); // not enrolled yet: no way around the set-up
  });

  it("an HR Admin at aal2 is signed in", async () => {
    signedInAs(USER_IDS.carla, "hr_admin");
    provider.currentProviderState.mockResolvedValue(live(CARLA_AUTH, "aal2", true));
    expect(await getSession()).toMatchObject({ userId: USER_IDS.carla, role: "hr_admin" });
  });

  it("an employee without an app needs nothing more; with one, aal2", async () => {
    signedInAs(USER_IDS.ana, "employee");
    provider.currentProviderState.mockResolvedValue(live(ANA_AUTH, "aal1", false));
    expect(await getSession()).toMatchObject({ userId: USER_IDS.ana });
    provider.currentProviderState.mockResolvedValue(live(ANA_AUTH, "aal1", true));
    expect(await getSession()).toBeNull();
    provider.currentProviderState.mockResolvedValue(live(ANA_AUTH, "aal2", true));
    expect(await getSession()).toMatchObject({ userId: USER_IDS.ana });
  });

  it("the role is read from the DATABASE: an employee promoted to HR Admin needs the code too", async () => {
    signedInAs(USER_IDS.ana, "hr_admin");
    mockDb.users.find((u) => u.id === USER_IDS.ana)!.role = "hr_admin";
    provider.currentProviderState.mockResolvedValue(live(ANA_AUTH, "aal1", false));
    expect(await getSession()).toBeNull();
  });

  it("only the mock adapter (no provider session) skips the check", async () => {
    signedInAs(USER_IDS.carla, "hr_admin");
    provider.currentProviderState.mockResolvedValue(NO_PROVIDER_SESSION);
    expect(await getSession()).toMatchObject({ role: "hr_admin" });
  });
});

describe("password sign-in → the authenticator step (AC1)", () => {
  const creds = { email: "carla.diaz@leavetrack.test", password: "correct horse battery" };

  it("an HR Admin is sent to /login/mfa and gets NO app session", async () => {
    provider.signInWithPassword.mockResolvedValue({ ok: true, authUserId: CARLA_AUTH });
    provider.currentProviderState.mockResolvedValue(live(CARLA_AUTH, "aal1", true));
    const out = await redirectOf(passwordLoginAction({}, form({ ...creds, next: "/users" })));
    expect(out).toEqual({ redirect: "/login/mfa?next=%2Fusers" });
    expect(jar.store.has(SESSION_COOKIE)).toBe(false);
  });

  it("an unsafe next is dropped on the way to the step", async () => {
    provider.signInWithPassword.mockResolvedValue({ ok: true, authUserId: CARLA_AUTH });
    provider.currentProviderState.mockResolvedValue(live(CARLA_AUTH, "aal1", false));
    const out = await redirectOf(
      passwordLoginAction({}, form({ ...creds, next: "//evil.example" })),
    );
    expect(out).toEqual({ redirect: "/login/mfa" });
  });

  it("an employee with an app is sent there too; without one, signed in straight away", async () => {
    const ana = { email: "ana@example.com", password: "pw" };
    provider.signInWithPassword.mockResolvedValue({ ok: true, authUserId: ANA_AUTH });
    provider.currentProviderState.mockResolvedValue(live(ANA_AUTH, "aal1", true));
    expect(await redirectOf(passwordLoginAction({}, form(ana)))).toEqual({
      redirect: "/login/mfa",
    });
    expect(jar.store.has(SESSION_COOKIE)).toBe(false);

    provider.currentProviderState.mockResolvedValue(live(ANA_AUTH, "aal1", false));
    expect(await redirectOf(passwordLoginAction({}, form(ana)))).toEqual({
      redirect: "/dashboard",
    });
    expect(jar.store.has(SESSION_COOKIE)).toBe(true);
  });
});

describe("the authenticator step (completeSignInStep)", () => {
  it("a right code → the app session; a wrong one → refused, counted, no session", async () => {
    provider.currentProviderState.mockResolvedValue(live(CARLA_AUTH, "aal1", true));
    provider.listTotpFactors.mockResolvedValue([
      { id: FACTOR, name: null, createdAt: "2026-12-01T00:00:00Z" },
    ]);

    expect(await completeSignInStep({ code: "000000" }, stepDeps())).toEqual({
      ok: false,
      error: WRONG_CODE_MESSAGE,
    });
    expect(jar.store.has(SESSION_COOKIE)).toBe(false);

    provider.verifyTotp.mockResolvedValue({ ok: true });
    provider.currentProviderState
      .mockResolvedValueOnce(live(CARLA_AUTH, "aal1", true)) // resolving who is signing in
      .mockResolvedValueOnce(live(CARLA_AUTH, "aal2", true)); // after the code
    const ok = await completeSignInStep({ code: "123 456" }, stepDeps());
    expect(ok).toMatchObject({ ok: true });
    expect(provider.verifyTotp).toHaveBeenLastCalledWith(expect.anything(), FACTOR, "123456");
    expect(provider.readSessionToken(jar.store.get(SESSION_COOKIE))).toMatchObject({
      uid: USER_IDS.carla,
      role: "hr_admin",
    });
  });

  it("tries every authenticator app (phone and tablet)", async () => {
    provider.currentProviderState
      .mockResolvedValueOnce(live(ANA_AUTH, "aal1", true))
      .mockResolvedValueOnce(live(ANA_AUTH, "aal2", true));
    provider.listTotpFactors.mockResolvedValue([
      { id: FACTOR, name: null, createdAt: "2026-12-01T00:00:00Z" },
      { id: FACTOR_2, name: null, createdAt: "2026-12-01T00:00:00Z" },
    ]);
    provider.verifyTotp.mockImplementation(async (_io, id) =>
      id === FACTOR_2 ? { ok: true } : { ok: false, reason: "wrong_code" },
    );
    expect(await completeSignInStep({ code: "123456" }, stepDeps())).toMatchObject({ ok: true });
  });

  it("five wrong codes throttle the account (shared with sign-in)", async () => {
    provider.currentProviderState.mockResolvedValue(live(CARLA_AUTH, "aal1", true));
    provider.listTotpFactors.mockResolvedValue([{ id: FACTOR, name: null, createdAt: "x" }]);
    for (let i = 0; i < 5; i++) await completeSignInStep({ code: "000000" }, stepDeps());
    provider.verifyTotp.mockResolvedValue({ ok: true });
    const r = await completeSignInStep({ code: "123456" }, stepDeps());
    expect(r).toMatchObject({ ok: false, error: expect.stringMatching(/Too many/) });
    expect(jar.store.has(SESSION_COOKIE)).toBe(false);
  });

  it("first-use set-up: the code verifies the NEW app, is audited and notified", async () => {
    provider.currentProviderState
      .mockResolvedValueOnce(live(CARLA_AUTH, "aal1", false))
      .mockResolvedValueOnce(live(CARLA_AUTH, "aal2", true));
    provider.verifyTotp.mockResolvedValue({ ok: true });
    const r = await completeSignInStep({ code: "123456", factorId: FACTOR }, stepDeps());
    expect(r).toMatchObject({ ok: true });
    expect(provider.verifyTotp).toHaveBeenCalledWith(expect.anything(), FACTOR, "123456");
    expect(mockDb.userAdminEvents.at(-1)).toMatchObject({
      userId: USER_IDS.carla,
      actorId: USER_IDS.carla,
      action: "mfa_enrolled",
    });
    expect(mockDb.notifications.at(-1)).toMatchObject({
      recipientId: USER_IDS.carla,
      type: "security.mfa_changed",
      payload: { change: "enrolled" },
    });
  });

  it("set-up is refused once an app exists: a code from THAT app is needed", async () => {
    provider.currentProviderState.mockResolvedValue(live(CARLA_AUTH, "aal1", true));
    provider.verifyTotp.mockResolvedValue({ ok: true });
    const r = await completeSignInStep({ code: "123456", factorId: FACTOR_2 }, stepDeps());
    expect(r).toMatchObject({ ok: false });
    expect(provider.verifyTotp).not.toHaveBeenCalled();
    expect(jar.store.has(SESSION_COOKIE)).toBe(false);
  });

  it("still aal1 after a 'verified' code → no session (fail closed)", async () => {
    provider.currentProviderState.mockResolvedValue(live(CARLA_AUTH, "aal1", true));
    provider.listTotpFactors.mockResolvedValue([{ id: FACTOR, name: null, createdAt: "x" }]);
    provider.verifyTotp.mockResolvedValue({ ok: true });
    expect(await completeSignInStep({ code: "123456" }, stepDeps())).toMatchObject({ ok: false });
    expect(jar.store.has(SESSION_COOKIE)).toBe(false);
  });

  it.each([
    ["no provider session", null, "no-session"],
    [
      "an unlinked identity",
      live("30000000-0000-4000-8000-00000000dead", "aal1", true),
      "not-linked",
    ],
  ] as const)("%s → restart sign-in", async (_label, providerState, reason) => {
    provider.currentProviderState.mockResolvedValue(providerState);
    expect(await completeSignInStep({ code: "123456" }, stepDeps())).toEqual({
      ok: false,
      restart: { ok: false, reason },
    });
  });

  it("a deactivated person → restart sign-in", async () => {
    mockDb.users.find((u) => u.id === USER_IDS.carla)!.isActive = false;
    provider.currentProviderState.mockResolvedValue(live(CARLA_AUTH, "aal1", true));
    expect(await completeSignInStep({ code: "123456" }, stepDeps())).toEqual({
      ok: false,
      restart: { ok: false, reason: "deactivated" },
    });
  });
});

describe("password set from a link (invite / reset)", () => {
  const pw = { password: "a-long-new-password", confirm: "a-long-new-password" };

  it("a reset for someone with an app needs a code from it BEFORE the password changes", async () => {
    provider.currentProviderState.mockResolvedValue(live(ANA_AUTH, "aal1", true));
    provider.listTotpFactors.mockResolvedValue([{ id: FACTOR, name: null, createdAt: "x" }]);
    expect(await setPasswordAction({}, form(pw))).toEqual({
      error: "Enter the 6-digit code from your authenticator app.",
    });
    expect(await setPasswordAction({}, form({ ...pw, code: "000000" }))).toMatchObject({
      error: expect.stringMatching(/didn't work/),
    });
    expect(provider.setPassword).not.toHaveBeenCalled();

    provider.verifyTotp.mockResolvedValue({ ok: true });
    provider.setPassword.mockResolvedValue({ ok: true, authUserId: ANA_AUTH });
    provider.currentProviderState
      .mockResolvedValueOnce(live(ANA_AUTH, "aal1", true))
      .mockResolvedValueOnce(live(ANA_AUTH, "aal2", true));
    expect(await redirectOf(setPasswordAction({}, form({ ...pw, code: "123456" })))).toEqual({
      redirect: "/dashboard",
    });
    expect(jar.store.has(SESSION_COOKIE)).toBe(true);
  });

  it("an invited HR Admin sets up an authenticator app before the first session", async () => {
    provider.currentProviderState.mockResolvedValue(live(CARLA_AUTH, "aal1", false));
    provider.setPassword.mockResolvedValue({ ok: true, authUserId: CARLA_AUTH });
    expect(await redirectOf(setPasswordAction({}, form(pw)))).toEqual({ redirect: "/login/mfa" });
    expect(jar.store.has(SESSION_COOKIE)).toBe(false);
  });
});

describe("Profile: your authenticator apps", () => {
  /** `allowed` = HR's "Allow two-step verification" switch (TASK-063); on unless a test turns it off. */
  const deps = (allowed = true) => ({
    provider,
    io: { getAll: () => [], setAll: () => {} },
    audit: memoryMfaAuditStore,
    optInAllowed: async () => allowed,
  });
  const ANA = { userId: USER_IDS.ana, role: "employee" as const };
  const CARLA = { userId: USER_IDS.carla, role: "hr_admin" as const };
  const factor = (id: string) => ({ id, name: null, createdAt: "2026-12-01T00:00:00Z" });

  it("adding one needs a right first code; it is audited and notified", async () => {
    await expect(
      confirmAuthenticatorEnrolment(ANA, { factorId: FACTOR, code: "12" }, deps()),
    ).rejects.toThrow(/6-digit/);
    await expect(
      confirmAuthenticatorEnrolment(ANA, { factorId: FACTOR, code: "000000" }, deps()),
    ).rejects.toThrow(WRONG_CODE_MESSAGE);
    expect(mockDb.userAdminEvents).toHaveLength(0);

    provider.verifyTotp.mockResolvedValue({ ok: true });
    await confirmAuthenticatorEnrolment(ANA, { factorId: FACTOR, code: "123456" }, deps());
    expect(mockDb.userAdminEvents.at(-1)).toMatchObject({
      action: "mfa_enrolled",
      userId: USER_IDS.ana,
    });
    expect(mockDb.notifications.at(-1)).toMatchObject({ type: "security.mfa_changed" });
  });

  it("an HR Admin can't remove their LAST app; with two they can (audited)", async () => {
    provider.listTotpFactors.mockResolvedValue([factor(FACTOR)]);
    await expect(
      removeAuthenticator({ userId: USER_IDS.carla, role: "hr_admin" }, FACTOR, deps()),
    ).rejects.toThrow(LAST_FACTOR_MESSAGE);
    expect(provider.removeTotp).not.toHaveBeenCalled();

    provider.listTotpFactors.mockResolvedValue([factor(FACTOR), factor(FACTOR_2)]);
    await removeAuthenticator({ userId: USER_IDS.carla, role: "hr_admin" }, FACTOR, deps());
    expect(provider.removeTotp).toHaveBeenCalledWith(expect.anything(), FACTOR);
    expect(mockDb.userAdminEvents.at(-1)).toMatchObject({ action: "mfa_removed" });
  });

  it("an employee may turn it off; someone else's factor is not found", async () => {
    provider.listTotpFactors.mockResolvedValue([factor(FACTOR)]);
    await expect(
      removeAuthenticator({ userId: USER_IDS.ana, role: "employee" }, FACTOR_2, deps()),
    ).rejects.toThrow(/wasn't found/);
    await removeAuthenticator({ userId: USER_IDS.ana, role: "employee" }, FACTOR, deps());
    expect(provider.removeTotp).toHaveBeenCalledTimes(1);
  });

  it("demo sign-in has no two-step verification", async () => {
    await expect(
      removeAuthenticator({ userId: USER_IDS.ana, role: "employee" }, FACTOR, {
        ...deps(),
        provider: { ...provider, name: "mock" as const },
      }),
    ).rejects.toThrow(/demo sign-in/);
  });

  describe("TASK-063 — HR's switch gates new set-ups only", () => {
    it("switch OFF: an Employee or Manager can't start or finish a set-up (403, nothing enrolled)", async () => {
      for (const who of [ANA, { userId: USER_IDS.ben, role: "manager" as const }]) {
        await expect(startAuthenticatorEnrolment(who, deps(false))).rejects.toMatchObject({
          code: "FORBIDDEN",
          message: NOT_ALLOWED_MESSAGE,
        });
        await expect(
          confirmAuthenticatorEnrolment(who, { factorId: FACTOR, code: "123456" }, deps(false)),
        ).rejects.toMatchObject({ code: "FORBIDDEN" });
      }
      expect(provider.enrolTotp).not.toHaveBeenCalled();
      expect(provider.verifyTotp).not.toHaveBeenCalled();
      expect(mockDb.userAdminEvents).toHaveLength(0);
    });

    it("switch ON: they can set one up", async () => {
      provider.enrolTotp.mockResolvedValue({
        ok: true,
        enrolment: {
          factorId: FACTOR,
          qrDataUri: "data:image/svg+xml;utf-8,<svg/>",
          secret: "ABCD",
        },
      });
      expect((await startAuthenticatorEnrolment(ANA, deps(true))).factorId).toBe(FACTOR);
      provider.verifyTotp.mockResolvedValue({ ok: true });
      await confirmAuthenticatorEnrolment(ANA, { factorId: FACTOR, code: "123456" }, deps(true));
      expect(mockDb.userAdminEvents.at(-1)).toMatchObject({ action: "mfa_enrolled" });
    });

    it("an HR Admin may always set one up — the switch never applies to them", async () => {
      provider.enrolTotp.mockResolvedValue({
        ok: true,
        enrolment: {
          factorId: FACTOR,
          qrDataUri: "data:image/svg+xml;utf-8,<svg/>",
          secret: "ABCD",
        },
      });
      await expect(startAuthenticatorEnrolment(CARLA, deps(false))).resolves.toBeDefined();
      provider.verifyTotp.mockResolvedValue({ ok: true });
      await confirmAuthenticatorEnrolment(CARLA, { factorId: FACTOR, code: "123456" }, deps(false));
    });

    it("HR switching it off mid-set-up stops the confirm (re-checked when it finishes)", async () => {
      provider.verifyTotp.mockResolvedValue({ ok: true });
      await expect(
        confirmAuthenticatorEnrolment(ANA, { factorId: FACTOR, code: "123456" }, deps(false)),
      ).rejects.toMatchObject({ code: "FORBIDDEN" });
      expect(provider.verifyTotp).not.toHaveBeenCalled();
    });

    it("removing is always allowed, switch on or off", async () => {
      provider.listTotpFactors.mockResolvedValue([factor(FACTOR)]);
      await removeAuthenticator(ANA, FACTOR, deps(false));
      expect(provider.removeTotp).toHaveBeenCalledWith(expect.anything(), FACTOR);
    });

    it("turn off: needs a code from one of your apps, then removes every app — each audited, even with the switch off", async () => {
      provider.listTotpFactors.mockResolvedValue([factor(FACTOR), factor(FACTOR_2)]);
      provider.verifyTotp.mockResolvedValue({ ok: true });
      expect(await turnOffTwoStep(ANA, { code: "123 456" }, deps(false))).toEqual({ removed: 2 });
      expect(provider.removeTotp).toHaveBeenCalledTimes(2);
      expect(mockDb.userAdminEvents.filter((e) => e.action === "mfa_removed")).toHaveLength(2);
    });

    it("turn off: a wrong or malformed code removes nothing", async () => {
      provider.listTotpFactors.mockResolvedValue([factor(FACTOR), factor(FACTOR_2)]);
      provider.verifyTotp.mockResolvedValue({ ok: false, reason: "wrong_code" });
      await expect(turnOffTwoStep(ANA, { code: "000000" }, deps())).rejects.toThrow(
        WRONG_CODE_MESSAGE,
      );
      await expect(turnOffTwoStep(ANA, { code: "12" }, deps())).rejects.toThrow(/6-digit/);
      await expect(turnOffTwoStep(ANA, { code: undefined }, deps())).rejects.toThrow(/6-digit/);
      expect(provider.removeTotp).not.toHaveBeenCalled();
      expect(mockDb.userAdminEvents).toHaveLength(0);
    });

    it("turn off: the app THIS session verified with is removed LAST (removing it first downgrades the session and the provider then refuses the rest — probed on GoTrue)", async () => {
      for (const [matches, expectedOrder] of [
        [FACTOR, [FACTOR_2, FACTOR]],
        [FACTOR_2, [FACTOR, FACTOR_2]],
      ] as const) {
        provider.removeTotp.mockClear();
        provider.listTotpFactors.mockResolvedValue([factor(FACTOR), factor(FACTOR_2)]);
        provider.verifyTotp.mockImplementation(async (_io, id) =>
          id === matches ? { ok: true } : { ok: false, reason: "wrong_code" },
        );
        await turnOffTwoStep(ANA, { code: "123456" }, deps());
        expect(provider.removeTotp.mock.calls.map((c) => c[1])).toEqual(expectedOrder);
      }
    });

    it("turn off is refused for an HR Admin (they must keep one) and checks nothing", async () => {
      provider.listTotpFactors.mockResolvedValue([factor(FACTOR), factor(FACTOR_2)]);
      await expect(turnOffTwoStep(CARLA, { code: "123456" }, deps(true))).rejects.toThrow(
        LAST_FACTOR_MESSAGE,
      );
      expect(provider.verifyTotp).not.toHaveBeenCalled();
      expect(provider.removeTotp).not.toHaveBeenCalled();
    });

    it("someone who already has an app still needs the code after HR turns the switch off (getSession unchanged)", async () => {
      jar.set(SESSION_COOKIE, provider.createSessionToken({ id: USER_IDS.ana, role: "employee" }));
      provider.currentProviderState.mockResolvedValue(live(ANA_AUTH, "aal1", true));
      expect(await getSession()).toBeNull(); // the code is still required; nothing reads the switch
      provider.currentProviderState.mockResolvedValue(live(ANA_AUTH, "aal2", true));
      expect(await getSession()).toMatchObject({ userId: USER_IDS.ana });
    });
  });
});
