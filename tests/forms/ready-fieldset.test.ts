import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { PasswordForm } from "@/components/profile/password-form";

/**
 * TASK-076 — the SERVER render of a form is locked. The password form only appears with real
 * sign-in, so a browser test on mock data can't reach it; this covers what the server sends.
 * (What happens when its scripts run is NOT covered here.)
 */
vi.mock("@/app/(app)/profile/actions", () => ({ changePasswordAction: vi.fn() }));

describe("password form, as sent by the server", () => {
  const markup = renderToStaticMarkup(createElement(PasswordForm));

  it("keeps every field and button inside a disabled fieldset", () => {
    const fieldset = /<fieldset disabled="" aria-busy="true"[^>]*>([\s\S]*)<\/fieldset>/.exec(
      markup,
    );
    expect(fieldset).not.toBeNull();
    const controls = (html: string) => html.match(/<(input|button)\b/g)?.length ?? 0;
    expect(controls(fieldset![1]!)).toBe(controls(markup));
    expect(controls(markup)).toBeGreaterThanOrEqual(4);
    expect(markup).toContain("Getting the form ready");
  });
});
