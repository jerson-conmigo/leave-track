import {
  expect,
  expectNoHorizontalOverflow,
  expectTapTargets,
  expectVisibleFocus,
  seriousA11yViolations,
  signInAs,
  tabUntil,
  test,
  USERS,
} from "./helpers";

/**
 * TASK-044 (AC3) — the Profile page at every mobile viewport (375, 320, landscape): reached from
 * the user menu, shows the person's details, and (demo sign-in) explains that passwords can't be
 * changed here. No overflow, 44px targets, visible focus, no serious axe violations.
 * The password change itself needs real Supabase Auth: unit tests + a local-stack check.
 */
test("Profile: from the user menu, details shown, passes the mobile and accessibility checks", async ({
  context,
  page,
}) => {
  await signInAs(context, "employee", USERS.ana);
  await page.goto("/dashboard");
  await page
    .getByRole("button", { name: /account menu|user menu|Ana Reyes/i })
    .first()
    .click();
  await page.getByRole("menuitem", { name: "Profile" }).click();
  await expect(page).toHaveURL(/\/profile$/);
  await expect(page.getByRole("heading", { name: "Profile", level: 1 })).toBeVisible();

  const details = page.locator("dl");
  await expect(details).toContainText("Ana Reyes");
  await expect(details).toContainText("ana.reyes@leavetrack.test");
  await expect(details).toContainText("Employee");
  await expect(details).toContainText("Ben Ortiz");
  await expect(
    page.getByText("Password changes aren't available with demo sign-in."),
  ).toBeVisible();
  // TASK-046: demo sign-in has no provider — two-step verification is explained, not offered.
  await expect(
    page.getByText("Two-step verification isn't available with demo sign-in."),
  ).toBeVisible();

  await expectNoHorizontalOverflow(page);
  await expectTapTargets(page);
  expect(await seriousA11yViolations(page)).toEqual([]);
  const menu = page.getByRole("button", { name: /account menu|user menu|Ana Reyes/i }).first();
  await tabUntil(page, menu);
  await expectVisibleFocus(menu);
});

test("Profile: dark theme passes axe (contrast)", async ({ context, page }) => {
  await signInAs(context, "employee", USERS.ana); // clears cookies — set the theme AFTER it
  await context.addCookies([
    { name: "lt-theme", value: "dark", url: test.info().project.use.baseURL! },
  ]);
  await page.goto("/profile");
  await expect(page.locator("html")).toHaveClass(/(^|\s)dark(\s|$)/);
  await expect(page.getByRole("heading", { name: "Profile", level: 1 })).toBeVisible();
  expect(await seriousA11yViolations(page)).toEqual([]);
});
