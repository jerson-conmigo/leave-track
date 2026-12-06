import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { SESSION_COOKIE } from "@/lib/auth/cookies";
import { USER_IDS } from "@/lib/data/mock/fixtures";
import { mockDb, resetMockDb } from "@/lib/data/mock/store";
import { memoryRateLimitStore } from "@/lib/rate-limit/memory-store";
import { fakeJar, fakeSupabaseProvider, type FakeProvider } from "./fake-provider";

/**
 * TASK-046 (US-14 AC2, task AC3) — sign in with an emailed one-time code.
 *  - Sending answers the same whether or not the address has an account (no enumeration) and
 *    never creates an identity (the adapter passes shouldCreateUser: false).
 *  - The code is checked by the provider (single use, expires — tests/auth/mfa-supabase.int.test.ts
 *    proves both on a real stack); the user is then found ONLY by users.auth_user_id.
 *  - Sends and wrong codes share the sign-in throttle; HR Admins still need an authenticator code.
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

const { sendEmailCodeAction, verifyEmailCodeAction } = await import("@/app/(public)/login/actions");

const ANA_AUTH = "30000000-0000-4000-8000-000000000101";
const CARLA_AUTH = "30000000-0000-4000-8000-000000000001";
let provider: FakeProvider;
let jar: ReturnType<typeof fakeJar>;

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

beforeEach(() => {
  resetMockDb();
  memoryRateLimitStore.clear();
  mockDb.authLinks.push(
    { authUserId: ANA_AUTH, userId: USER_IDS.ana },
    { authUserId: CARLA_AUTH, userId: USER_IDS.carla },
  );
  provider = fakeSupabaseProvider();
  jar = fakeJar();
  state.provider = provider;
  state.jar = jar;
});
afterEach(() => resetMockDb());

describe("sendEmailCodeAction", () => {
  it("the same answer for any well-formed address (no enumeration)", async () => {
    const known = await sendEmailCodeAction({}, form({ email: "ana@example.com" }));
    const unknown = await sendEmailCodeAction({}, form({ email: "nobody@example.com" }));
    expect(known).toEqual({ sentTo: "ana@example.com" });
    expect(unknown).toEqual({ sentTo: "nobody@example.com" });
    expect(provider.sendEmailCode).toHaveBeenCalledTimes(2);
  });

  it("an invalid email is refused before the provider is asked", async () => {
    expect(await sendEmailCodeAction({}, form({ email: "nope" }))).toMatchObject({
      error: expect.any(String),
    });
    expect(provider.sendEmailCode).not.toHaveBeenCalled();
  });

  it("sends count against the sign-in throttle (codes can't be sprayed)", async () => {
    for (let i = 0; i < 5; i++) await sendEmailCodeAction({}, form({ email: "ana@example.com" }));
    expect(await sendEmailCodeAction({}, form({ email: "ana@example.com" }))).toMatchObject({
      error: expect.stringMatching(/Too many/),
    });
    expect(provider.sendEmailCode).toHaveBeenCalledTimes(5);
  });

  it("demo sign-in has no emailed codes", async () => {
    state.provider = { ...provider, name: "mock" };
    expect(await sendEmailCodeAction({}, form({ email: "ana@example.com" }))).toMatchObject({
      error: expect.any(String),
    });
  });
});

describe("verifyEmailCodeAction", () => {
  it("a right code signs in the user LINKED to that identity", async () => {
    provider.verifyEmailCode.mockResolvedValue({ ok: true, authUserId: ANA_AUTH });
    const out = await redirectOf(
      verifyEmailCodeAction(
        {},
        form({ email: "ana@example.com", code: "123 456", next: "/balance" }),
      ),
    );
    expect(out).toEqual({ redirect: "/balance" });
    expect(provider.verifyEmailCode).toHaveBeenCalledWith(
      expect.anything(),
      "ana@example.com",
      "123456",
    );
    expect(provider.readSessionToken(jar.store.get(SESSION_COOKIE))).toMatchObject({
      uid: USER_IDS.ana,
    });
  });

  it("a wrong, used or expired code → one message, no session, the form stays on the code", async () => {
    provider.verifyEmailCode.mockResolvedValue({ ok: false });
    expect(
      await verifyEmailCodeAction({}, form({ email: "ana@example.com", code: "000000" })),
    ).toEqual({
      error: expect.stringMatching(/wrong or has expired/),
      sentTo: "ana@example.com",
    });
    expect(jar.store.has(SESSION_COOKIE)).toBe(false);
  });

  it("a malformed code is refused before the provider is asked", async () => {
    expect(
      await verifyEmailCodeAction({}, form({ email: "ana@example.com", code: "12ab" })),
    ).toMatchObject({ error: expect.stringMatching(/6-digit/) });
    expect(provider.verifyEmailCode).not.toHaveBeenCalled();
  });

  it("an unlinked identity is refused and signed out", async () => {
    provider.verifyEmailCode.mockResolvedValue({
      ok: true,
      authUserId: "30000000-0000-4000-8000-00000000dead",
    });
    expect(
      await verifyEmailCodeAction({}, form({ email: "x@example.com", code: "123456" })),
    ).toMatchObject({
      error: expect.stringMatching(/isn't set up/),
    });
    expect(provider.signOut).toHaveBeenCalled();
    expect(jar.store.has(SESSION_COOKIE)).toBe(false);
  });

  it("an HR Admin still enters an authenticator code next (AC1)", async () => {
    provider.verifyEmailCode.mockResolvedValue({ ok: true, authUserId: CARLA_AUTH });
    provider.currentProviderState.mockResolvedValue({
      authUserId: CARLA_AUTH,
      aal: "aal1",
      hasVerifiedFactor: true,
    });
    const out = await redirectOf(
      verifyEmailCodeAction({}, form({ email: "carla.diaz@leavetrack.test", code: "123456" })),
    );
    expect(out).toEqual({ redirect: "/login/mfa" });
    expect(jar.store.has(SESSION_COOKIE)).toBe(false);
  });
});
