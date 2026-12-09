import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

/**
 * TASK-085 — the Supabase Auth email templates. The flows depend on exact placeholders and links
 * (the verify route reads token_hash + type; the sign-in code is typed, not clicked), so those are
 * pinned here; so is the "no external resources" rule that keeps the emails safe and readable.
 */
const root = path.resolve(import.meta.dirname, "../..");
const read = (f: string) => readFileSync(path.join(root, "supabase/templates", f), "utf8");
const link = (type: string) =>
  `{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&amp;type=${type}`;

const LINK_EMAILS = [
  ["invite.html", "invite"],
  ["recovery.html", "recovery"],
  ["email_change.html", "email_change"],
] as const;
const ALL = [
  ...LINK_EMAILS.map(([f]) => f),
  "magic_link.html",
  "email_changed_notification.html",
  "password_changed_notification.html",
];

describe("TASK-085 — auth email templates", () => {
  it.each(LINK_EMAILS)("%s links to /auth/confirm with token_hash and type=%s", (file, type) => {
    const html = read(file);
    expect(html).toContain(`href="${link(type)}"`);
    // The plain URL is shown as a fallback under the button.
    expect(html.split(link(type)).length - 1).toBe(2);
  });

  it("the sign-in code email shows the code and has no link at all", () => {
    const html = read("magic_link.html");
    expect(html).toContain("{{ .Token }}");
    expect(html).not.toMatch(/<a\s/i);
    expect(html).not.toContain("TokenHash");
    expect(html).toContain("10 minutes"); // otp_expiry = 600 in config.toml
  });

  it("the email-change emails name the addresses", () => {
    expect(read("email_change.html")).toMatch(/\{\{ \.Email \}\}[\s\S]*\{\{ \.NewEmail \}\}/);
    expect(read("email_changed_notification.html")).toMatch(
      /\{\{ \.OldEmail \}\}[\s\S]*\{\{ \.Email \}\}/,
    );
  });

  it.each(ALL)("%s: inline styles only, nothing external, a 'wasn't you' line", (file) => {
    const html = read(file);
    expect(html).not.toMatch(/<(img|script|link|style|iframe)\b/i);
    expect(html).not.toMatch(/url\(|@import/i);
    // The only URLs are the app's own (the SiteURL placeholder) — no http(s) literals.
    expect(html).not.toMatch(/https?:\/\//i);
    expect(html).toMatch(/LeaveTrack/);
    expect(html).toMatch(/ignore\s+this\s+email|contact\s+HR|reset\s+your\s+password/i);
  });

  it("config.toml points every template at an existing file, and password_changed is on", () => {
    const toml = readFileSync(path.join(root, "supabase/config.toml"), "utf8");
    const paths = [...toml.matchAll(/^content_path = "\.\/(supabase\/templates\/[^"]+)"/gm)].map(
      (m) => m[1]!,
    );
    expect(paths.length).toBe(6);
    for (const p of paths) expect(existsSync(path.join(root, p)), p).toBe(true);
    expect(toml).toMatch(/^\[auth\.email\.notification\.password_changed\]\nenabled = true/m);
  });
});
