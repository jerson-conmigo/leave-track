import { describe, expect, it, vi } from "vitest";
// @ts-expect-error — plain ESM script without type declarations
import { resetMfa } from "../scripts/mfa-reset.mjs";

/**
 * TASK-046 (AC2 recovery) — the operator reset of a lost authenticator: deletes every factor of
 * the LINKED identity, then audits + notifies + signs out in one step. Refuses before touching
 * anything when the user is missing or not linked.
 */
const USER = {
  id: "00000000-0000-4000-8000-000000000101",
  auth_user_id: "30000000-0000-4000-8000-000000000101",
};
const ports = (over: Record<string, unknown> = {}) => ({
  findUser: vi.fn(async () => USER),
  listFactors: vi.fn(async () => [{ id: "f1" }, { id: "f2" }]),
  deleteFactor: vi.fn(async () => {}),
  recordReset: vi.fn(async () => {}),
  ...over,
});

describe("resetMfa", () => {
  it("deletes every factor of the linked identity, then records the reset", async () => {
    const p = ports();
    expect(await resetMfa(" Ana@Example.com ", p)).toEqual({
      ok: true,
      userId: USER.id,
      removed: 2,
    });
    expect(p.findUser).toHaveBeenCalledWith("Ana@Example.com");
    expect(p.deleteFactor.mock.calls).toEqual([
      [USER.auth_user_id, "f1"],
      [USER.auth_user_id, "f2"],
    ]);
    expect(p.recordReset).toHaveBeenCalledWith(USER.id);
  });

  it.each([
    ["an invalid email", "nope", ports(), "invalid-email"],
    ["no such user", "x@example.com", ports({ findUser: vi.fn(async () => null) }), "no-such-user"],
    [
      "an unlinked user",
      "x@example.com",
      ports({ findUser: vi.fn(async () => ({ ...USER, auth_user_id: null })) }),
      "not-linked",
    ],
  ])("%s → refused, nothing changed", async (_label, email, p, reason) => {
    expect(await resetMfa(email, p)).toEqual({ ok: false, reason });
    expect(p.deleteFactor).not.toHaveBeenCalled();
    expect(p.recordReset).not.toHaveBeenCalled();
  });

  it("a provider failure stops before the reset is recorded", async () => {
    const p = ports({ deleteFactor: vi.fn(async () => Promise.reject(new Error("refused"))) });
    await expect(resetMfa("ana@example.com", p)).rejects.toThrow("refused");
    expect(p.recordReset).not.toHaveBeenCalled();
  });
});
