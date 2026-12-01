import { beforeEach, describe, expect, it, vi } from "vitest";
import type { CookieIO } from "@/lib/auth/cookie-io";

/**
 * TASK-046 — the Supabase adapter's two-step verification and emailed codes, against a scripted
 * client (no network). Fails CLOSED; the assurance level is read from the token the Auth server
 * just accepted; emailed codes never create an identity.
 */
const mfa = {
  listFactors: vi.fn(),
  enroll: vi.fn(),
  unenroll: vi.fn(),
  challengeAndVerify: vi.fn(),
};
const auth = {
  getSession: vi.fn(),
  getUser: vi.fn(),
  signInWithOtp: vi.fn(),
  verifyOtp: vi.fn(),
  mfa,
};
vi.mock("@supabase/ssr", () => ({ createServerClient: vi.fn(() => ({ auth })) }));
vi.mock("@/lib/env", async (orig) => {
  const actual = await orig<typeof import("@/lib/env")>();
  return {
    ...actual,
    env: {
      ...actual.env,
      AUTH_PROVIDER: "supabase",
      NEXT_PUBLIC_SUPABASE_URL: "https://project.supabase.co",
      NEXT_PUBLIC_SUPABASE_ANON_KEY: "anon-key",
    },
  };
});
const { supabaseAccount } = await import("@/lib/auth/supabase/adapter");

const io: CookieIO = { getAll: () => [], setAll: () => {} };
const AUTH_ID = "30000000-0000-4000-8000-000000000001";
const FACTOR = "40000000-0000-4000-8000-000000000001";
const jwt = (claims: Record<string, unknown>) =>
  `h.${Buffer.from(JSON.stringify(claims)).toString("base64url")}.s`;

beforeEach(() => {
  for (const fn of [
    ...Object.values(mfa),
    auth.getSession,
    auth.getUser,
    auth.signInWithOtp,
    auth.verifyOtp,
  ]) {
    fn.mockReset();
  }
});

describe("currentProviderState", () => {
  const user = (factors: unknown[]) => ({ data: { user: { id: AUTH_ID, factors } }, error: null });

  it("reads aal from the token the Auth server accepted, and verified TOTP factors", async () => {
    const token = jwt({ aal: "aal2" });
    auth.getSession.mockResolvedValue({ data: { session: { access_token: token } } });
    auth.getUser.mockResolvedValue(user([{ factor_type: "totp", status: "verified" }]));
    expect(await supabaseAccount.currentProviderState(io)).toEqual({
      authUserId: AUTH_ID,
      aal: "aal2",
      hasVerifiedFactor: true,
    });
    expect(auth.getUser).toHaveBeenCalledWith(token); // THAT token is checked by the server
  });

  it("an unverified factor doesn't count; a missing or odd aal is aal1", async () => {
    auth.getSession.mockResolvedValue({ data: { session: { access_token: jwt({}) } } });
    auth.getUser.mockResolvedValue(user([{ factor_type: "totp", status: "unverified" }]));
    expect(await supabaseAccount.currentProviderState(io)).toMatchObject({
      aal: "aal1",
      hasVerifiedFactor: false,
    });
    auth.getSession.mockResolvedValue({ data: { session: { access_token: "garbage" } } });
    expect(await supabaseAccount.currentProviderState(io)).toMatchObject({ aal: "aal1" });
  });

  it("no session, a refused token or a throw → null (fail closed)", async () => {
    auth.getSession.mockResolvedValue({ data: { session: null } });
    expect(await supabaseAccount.currentProviderState(io)).toBeNull();
    auth.getSession.mockResolvedValue({
      data: { session: { access_token: jwt({ aal: "aal2" }) } },
    });
    auth.getUser.mockResolvedValue({ data: { user: null }, error: { status: 401 } });
    expect(await supabaseAccount.currentProviderState(io)).toBeNull();
    auth.getSession.mockRejectedValue(new Error("down"));
    expect(await supabaseAccount.currentProviderState(io)).toBeNull();
  });
});

describe("authenticator apps", () => {
  it("enrolment drops an abandoned (unverified) set-up first, then returns the QR code", async () => {
    mfa.listFactors.mockResolvedValue({
      data: { all: [{ id: "old", factor_type: "totp", status: "unverified" }], totp: [] },
    });
    mfa.unenroll.mockResolvedValue({ error: null });
    mfa.enroll.mockResolvedValue({
      data: {
        id: FACTOR,
        type: "totp",
        totp: { qr_code: "data:image/svg+xml;utf-8,<svg/>", secret: "ABCD" },
      },
      error: null,
    });
    expect(await supabaseAccount.enrolTotp(io)).toEqual({
      ok: true,
      enrolment: { factorId: FACTOR, qrDataUri: "data:image/svg+xml;utf-8,<svg/>", secret: "ABCD" },
    });
    expect(mfa.unenroll).toHaveBeenCalledWith({ factorId: "old" });
  });

  it("a wrong code is 'wrong_code'; any other refusal is 'refused'", async () => {
    mfa.challengeAndVerify.mockResolvedValue({ error: { code: "mfa_verification_failed" } });
    expect(await supabaseAccount.verifyTotp(io, FACTOR, "000000")).toEqual({
      ok: false,
      reason: "wrong_code",
    });
    mfa.challengeAndVerify.mockResolvedValue({ error: { code: "insufficient_aal" } });
    expect(await supabaseAccount.verifyTotp(io, FACTOR, "000000")).toEqual({
      ok: false,
      reason: "refused",
    });
    mfa.challengeAndVerify.mockResolvedValue({ error: null });
    expect(await supabaseAccount.verifyTotp(io, FACTOR, "123456")).toEqual({ ok: true });
  });

  it("lists only VERIFIED factors (data.totp); null when the provider refuses", async () => {
    mfa.listFactors.mockResolvedValue({
      data: { totp: [{ id: FACTOR, friendly_name: "x", created_at: "2026-12-01T00:00:00Z" }] },
      error: null,
    });
    expect(await supabaseAccount.listTotpFactors(io)).toEqual([
      { id: FACTOR, name: "x", createdAt: "2026-12-01T00:00:00Z" },
    ]);
    mfa.listFactors.mockResolvedValue({ data: null, error: { status: 401 } });
    expect(await supabaseAccount.listTotpFactors(io)).toBeNull();
  });
});

describe("emailed codes", () => {
  it("never creates an identity, and swallows every error (no enumeration)", async () => {
    auth.signInWithOtp.mockResolvedValue({ error: { code: "otp_disabled" } });
    await expect(supabaseAccount.sendEmailCode("nobody@example.com")).resolves.toBeUndefined();
    expect(auth.signInWithOtp).toHaveBeenCalledWith({
      email: "nobody@example.com",
      options: { shouldCreateUser: false },
    });
    auth.signInWithOtp.mockRejectedValue(new Error("down"));
    await expect(supabaseAccount.sendEmailCode("a@example.com")).resolves.toBeUndefined();
  });

  it("verifies with type 'email' and returns the identity", async () => {
    auth.verifyOtp.mockResolvedValue({ data: { user: { id: AUTH_ID } }, error: null });
    expect(await supabaseAccount.verifyEmailCode(io, "a@example.com", "123456")).toEqual({
      ok: true,
      authUserId: AUTH_ID,
    });
    expect(auth.verifyOtp).toHaveBeenCalledWith({
      email: "a@example.com",
      token: "123456",
      type: "email",
    });
    auth.verifyOtp.mockResolvedValue({ data: { user: null }, error: { code: "otp_expired" } });
    expect(await supabaseAccount.verifyEmailCode(io, "a@example.com", "123456")).toEqual({
      ok: false,
    });
  });
});
