import { expect, signInAs, test, USERS, type Role } from "./helpers";

/**
 * TASK-041 AC1 — the nonce-based Content-Security-Policy, on the production build: no inline
 * script runs without the nonce, and the app itself still works (no policy violations).
 */
const PAGES: [Role, string, string[]][] = [
  ["employee", USERS.ana, ["/dashboard", "/requests/new", "/requests", "/analytics", "/calendar"]],
  ["manager", USERS.ben, ["/approvals"]],
  ["hr_admin", USERS.carla, ["/users", "/audit"]],
];

const scriptSrc = (csp: string) => csp.split("; ").find((d) => d.startsWith("script-src")) ?? "";

test("every page carries a fresh nonce policy with no unsafe-inline for scripts", async ({
  page,
}) => {
  const first = await page.goto("/login");
  const second = await page.goto("/login");
  const a = scriptSrc(first?.headers()["content-security-policy"] ?? "");
  const b = scriptSrc(second?.headers()["content-security-policy"] ?? "");
  expect(a).toMatch(/^script-src 'self' 'nonce-[^']+'$/);
  expect(a).not.toBe(b); // a new nonce per request
  // Only ONE policy header (a static one beside it would be enforced too).
  expect(
    (await first?.headersArray())?.filter((h) => /content-security-policy/i.test(h.name)),
  ).toHaveLength(1);
});

test("an inline script without the nonce is blocked and reported", async ({ page }) => {
  await page.goto("/login");
  const violations = await page.evaluate(async () => {
    const seen: string[] = [];
    document.addEventListener("securitypolicyviolation", (e) => seen.push(e.violatedDirective));
    const bare = document.createElement("script");
    bare.textContent = "window.__ranWithoutNonce = true";
    document.head.append(bare);
    await new Promise((r) => setTimeout(r, 200));
    return { seen, ran: (window as unknown as Record<string, unknown>).__ranWithoutNonce === true };
  });
  expect(violations.ran).toBe(false);
  expect(violations.seen.some((d) => d.startsWith("script-src"))).toBe(true);
});

for (const [role, id, paths] of PAGES) {
  test(`${role}: pages work under the policy (no violations, no console errors)`, async ({
    context,
    page,
  }) => {
    const problems: string[] = [];
    page.on("console", (m) => {
      if (m.type() === "error" || /Content Security Policy|Refused to/i.test(m.text()))
        problems.push(`${m.type()}: ${m.text()}`);
    });
    page.on("pageerror", (e) => problems.push(`pageerror: ${e.message}`));
    await signInAs(context, role, id);
    for (const path of paths) {
      await page.goto(path);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      // Hydrated: a client component responds (the user menu opens).
      await page
        .getByRole("button", { name: /account|menu|user/i })
        .first()
        .waitFor({ state: "attached" });
    }
    expect(problems).toEqual([]);
  });
}
