import {
  expect,
  expectNoHorizontalOverflow,
  expectTapTargets,
  seriousA11yViolations,
  signInAs,
  test,
  USERS,
} from "./helpers";

/**
 * TASK-040 (US-18) — the HR settings page in a real browser (mock store): HR changes a setting,
 * an out-of-range value is refused with the allowed range (AC1), the change shows in the
 * page's history and in the audit report (AC2), and other roles can't open it.
 */
test("HR changes the longest leave request; out-of-range is refused; the change is recorded", async ({
  context,
  page,
}) => {
  await signInAs(context, "hr_admin", USERS.carla);
  await page.goto("/settings");
  await expect(page.getByRole("heading", { name: "Settings", level: 1 })).toBeVisible();
  await expect(
    page.getByText("New requests only — existing requests stay as they are."),
  ).toBeVisible();

  const field = page.getByLabel("Longest leave request (calendar days, 1–365)");
  await expect(field).toHaveValue("90"); // today's default
  const save = page.getByRole("button", { name: "Save Longest leave request" });

  await field.fill("400");
  await save.click();
  await expect(page.getByText("Enter a whole number from 1 to 365 calendar days.")).toBeVisible();
  await expect(field).toHaveAttribute("aria-invalid", "true");

  await field.fill("60");
  await save.click();
  await expect(page.locator("[data-sonner-toast]").first()).toContainText(
    "Longest leave request saved",
  );
  await page.reload();
  await expect(page.getByLabel("Longest leave request (calendar days, 1–365)")).toHaveValue("60");
  await page.goto("/settings?tab=history"); // TASK-083: the history is its own tab
  const history = page.getByRole("list", { name: "Recent setting changes" });
  await expect(history.getByRole("listitem").first()).toContainText("Longest leave request");
  await expect(history.getByRole("listitem").first()).toContainText("not set → 60");
  await expect(history.getByRole("listitem").first()).toContainText("Carla Diaz");

  await expectNoHorizontalOverflow(page);
  await expectTapTargets(page);
  expect(await seriousA11yViolations(page)).toEqual([]);

  await page.goto("/audit?tab=history");
  await expect(page.getByRole("heading", { name: "Settings changes" })).toBeVisible();
  await expect(page.getByRole("list", { name: "Recent setting changes" })).toContainText(
    "Longest leave request",
  );
});

test("employees and managers can't open Settings", async ({ context, page }) => {
  for (const [role, id] of [
    ["employee", USERS.ana],
    ["manager", USERS.ben],
  ] as const) {
    await signInAs(context, role, id);
    await page.goto("/settings");
    await expect(page).toHaveURL(/\/forbidden/);
  }
});
