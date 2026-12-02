import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

/**
 * TASK-063 — what the Profile card says in each state (the server pages decide `canAdd` from HR's
 * switch; the server actions enforce it again — tests/auth/mfa.test.ts).
 */
vi.mock("@/app/(app)/profile/actions", () => ({
  confirmAuthenticatorAction: vi.fn(),
  removeAuthenticatorAction: vi.fn(),
  startAuthenticatorAction: vi.fn(),
  turnOffTwoStepAction: vi.fn(),
}));
const { MfaSettings } = await import("@/components/profile/mfa-settings");

const factor = {
  id: "40000000-0000-4000-8000-000000000001",
  name: null,
  createdAt: "2026-12-01T00:00:00Z",
};
const card = (props: { factors: (typeof factor)[]; hrAdmin: boolean; canAdd: boolean }) =>
  renderToStaticMarkup(createElement(MfaSettings, props));

describe("the two-step verification card", () => {
  it("switch off, no app: says HR hasn't turned it on — and offers no set-up", () => {
    const out = card({ factors: [], hrAdmin: false, canAdd: false });
    expect(out).toContain("Off — HR hasn&#x27;t turned on two-step verification.");
    expect(out).not.toContain("Set up authenticator app");
    expect(out).not.toContain("Turn off two-step verification");
  });

  it("switch off, but already set up: stays on, can be turned off, can't add another", () => {
    const out = card({ factors: [factor], hrAdmin: false, canAdd: false });
    expect(out).toContain("On — you enter a code");
    expect(out).toContain(
      "HR isn&#x27;t allowing new set-ups right now. Yours stays on until you turn it off.",
    );
    expect(out).toContain("Turn off two-step verification");
    expect(out).not.toContain("Add another authenticator app");
    expect(out).toContain("Remove"); // the per-app Remove is still there
  });

  it("switch on, not set up: offers the set-up, and no 'turn off'", () => {
    const out = card({ factors: [], hrAdmin: false, canAdd: true });
    expect(out).toContain("Off — you sign in with your password");
    expect(out).toContain("Set up authenticator app");
    expect(out).not.toContain("Turn off two-step verification");
  });

  it("switch on, set up: can add another or turn it off", () => {
    const out = card({ factors: [factor], hrAdmin: false, canAdd: true });
    expect(out).toContain("Add another authenticator app");
    expect(out).toContain("Turn off two-step verification");
  });

  it("an HR Admin: always set-up and add; never 'turn off'; the last app is marked required", () => {
    const out = card({ factors: [factor], hrAdmin: true, canAdd: true });
    expect(out).toContain("Add another authenticator app");
    expect(out).not.toContain("Turn off two-step verification");
    expect(out).toContain("Required for HR Admins");
  });
});
