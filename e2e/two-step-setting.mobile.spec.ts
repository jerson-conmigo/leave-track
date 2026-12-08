import {
  enlargeText,
  expect,
  expectNoHorizontalOverflow,
  expectTapTargets,
  seriousA11yViolations,
  signInAs,
  test,
  USERS,
} from "./helpers";

/**
 * TASK-063 — HR's "Allow two-step verification" switch on the Settings page, at every mobile
 * viewport (375, 320, landscape): off by default; HR turns it on and off; the state is written
 * out (never colour alone); every change is recorded; other roles can't reach it. What the switch
 * does to people's Profile (and the server refusing new set-ups while it is off) is covered by
 * tests/auth/mfa.test.ts, tests/profile/mfa-card.test.ts and e2e-supabase/mfa.spec.ts.
 */
test("HR turns two-step verification on and off; it is off by default and every change is recorded", async ({
  context,
  page,
}) => {
  await signInAs(context, "hr_admin", USERS.carla);
  await page.goto("/settings");
  const toggle = page.getByRole("switch", { name: /Allow two-step verification/ });
  await expect(toggle).not.toBeChecked(); // the default: off
  await expect(page.getByText("Allow two-step verification: Off")).toBeVisible();
  await expect(
    page.getByText("New set-ups only — people who already have an authenticator app keep it"),
  ).toBeVisible();

  await toggle.check();
  await expect(page.getByText("Allow two-step verification: On")).toBeVisible();
  await page.getByRole("button", { name: "Save Allow two-step verification" }).click();
  await expect(page.locator("[data-sonner-toast]").first()).toContainText(
    "Allow two-step verification saved",
  );
  await page.reload();
  await expect(page.getByRole("switch", { name: /Allow two-step verification/ })).toBeChecked();

  await page.goto("/settings?tab=history"); // TASK-083: the history is its own tab
  const history = page.getByRole("list", { name: "Recent setting changes" });
  await expect(history.getByRole("listitem").first()).toContainText("Allow two-step verification");
  await expect(history.getByRole("listitem").first()).toContainText("Off → On");
  await expect(history.getByRole("listitem").first()).toContainText("Carla Diaz");

  await page.goto("/settings");
  await page.getByRole("switch", { name: /Allow two-step verification/ }).uncheck();
  await page.getByRole("button", { name: "Save Allow two-step verification" }).click();
  await expect(page.locator("[data-sonner-toast]").first()).toContainText("saved");
  await page.goto("/settings?tab=history");
  await expect(history.getByRole("listitem").first()).toContainText("On → Off");
});

test("the switch fits every viewport: no overflow (also at 200% text), 44px targets, no serious axe violations", async ({
  context,
  page,
}) => {
  await signInAs(context, "hr_admin", USERS.carla);
  await page.goto("/settings");
  await expect(page.getByRole("switch", { name: /Allow two-step verification/ })).toBeVisible();
  await expectNoHorizontalOverflow(page);
  await expectTapTargets(page);
  expect(await seriousA11yViolations(page)).toEqual([]);
  await enlargeText(page);
  await expectNoHorizontalOverflow(page);
});

test("dark theme passes axe (contrast)", async ({ context, page }) => {
  await signInAs(context, "hr_admin", USERS.carla);
  await context.addCookies([
    { name: "lt-theme", value: "dark", url: test.info().project.use.baseURL! },
  ]);
  await page.goto("/settings");
  await expect(page.locator("html")).toHaveClass(/(^|\s)dark(\s|$)/);
  await expect(page.getByRole("switch", { name: /Allow two-step verification/ })).toBeVisible();
  expect(await seriousA11yViolations(page)).toEqual([]);
});

test("the API takes 0 or 1 for the switch, refuses anything else, and only HR may change it", async ({
  context,
  page,
}) => {
  await signInAs(context, "employee", USERS.ana);
  expect(
    (await page.request.put("/api/settings/two_step_available", { data: { value: 1 } })).status(),
  ).toBe(403);
  await signInAs(context, "hr_admin", USERS.carla);
  const bad = await page.request.put("/api/settings/two_step_available", { data: { value: 2 } });
  expect(bad.status()).toBe(400);
  expect(JSON.stringify(await bad.json())).toContain("Send 0 (off) or 1 (on).");
  const ok = await page.request.put("/api/settings/two_step_available", { data: { value: 1 } });
  expect(ok.status()).toBe(200);
  const read = await (await page.request.get("/api/settings")).json();
  expect(read.data.values.two_step_available).toBe(1);
});
