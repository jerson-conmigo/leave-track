import type { Page } from "@playwright/test";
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
 * TASK-039 (US-18 AC1, AC3) — HR schedules an accrual rate on /policies in a real browser (mock
 * store, production build): the scheduled line, the history with who set it, withdrawal, and
 * the mobile, focus and axe checks for every new state. The seeded accrual covers 2026-11, so
 * the first month offered depends on today; the test reads it from the dialog.
 */
async function checkPage(page: Page) {
  await expectNoHorizontalOverflow(page);
  await expectTapTargets(page);
  expect(await seriousA11yViolations(page)).toEqual([]);
}

test("HR schedules a rate, sees it scheduled and in the history, then withdraws it", async ({
  context,
  page,
}) => {
  await signInAs(context, "hr_admin", USERS.carla);
  await page.goto("/policies");
  await checkPage(page);

  const change = page.getByRole("button", { name: "Change rate for Ana Reyes, Vacation" }).first();
  await tabUntil(page, change);
  await expectVisibleFocus(change);
  await page.keyboard.press("Enter");
  const dialog = page.getByRole("dialog");
  await expect(dialog).toContainText("Now 1.25 days a month");
  // B62: pick the SECOND month offered — always in the future, so the rate is "scheduled" on any
  // date (the first can be the current, not-yet-accrued month, which takes effect at once).
  await dialog.getByLabel("Takes effect from").click();
  const option = page.getByRole("option").nth(1);
  const month = (await option.textContent())!.trim();
  expect(month).toMatch(/^[A-Z][a-z]+ \d{4}$/);
  await option.click();
  await expect(page.getByRole("listbox")).toBeHidden();
  await dialog.getByLabel("Days accrued per month").fill("2");
  await checkPage(page);
  await dialog.getByRole("button", { name: "Schedule rate" }).click();
  await expect(page.locator("[data-sonner-toast]").first()).toContainText("Rate scheduled");
  await expect(dialog).toBeHidden();
  await expect(change).toBeFocused(); // focus returns to the trigger
  await expect(page.getByText(`Next change: 2 days / month from ${month}`)).toBeVisible();

  await page.getByRole("button", { name: "History for Ana Reyes, Vacation" }).first().click();
  const history = page.getByRole("dialog");
  const versions = history.getByRole("list", { name: "Policy versions" });
  await expect(versions).toContainText(`2 days a month from ${month}`);
  await expect(versions).toContainText("Set by Carla Diaz");
  await expect(versions).toContainText("Original rate");
  await page.reload(); // drop the toast before the axe scan of the history state
  await page.getByRole("button", { name: "History for Ana Reyes, Vacation" }).first().click();
  await expect(page.getByRole("list", { name: "Policy versions" })).toBeVisible();
  await checkPage(page);
  await page.getByRole("button", { name: `Withdraw the 2 days rate from ${month}` }).click();
  await expect(page.getByRole("list", { name: "Policy versions" })).toContainText("Withdrawn");
});

test("a duplicate month is refused inline; HR's own row has no actions; Add policy is accessible", async ({
  context,
  page,
}) => {
  await signInAs(context, "hr_admin", USERS.carla);
  await page.goto("/policies");
  for (const rate of ["2", "3"]) {
    await page.getByRole("button", { name: "Change rate for Ana Reyes, Sick" }).first().click();
    const dialog = page.getByRole("dialog");
    await dialog.getByLabel("Days accrued per month").fill(rate);
    await dialog.getByRole("button", { name: "Schedule rate" }).click();
    if (rate === "2") await expect(dialog).toBeHidden();
    else await expect(dialog.getByRole("alert")).toContainText("already scheduled for that month");
  }
  await page.keyboard.press("Escape");
  await page.reload(); // drop the success toast before the axe scan (coding standards)

  await expect(
    page.getByText("Your own policy — another HR Admin changes it.").first(),
  ).toBeVisible();
  await expect(page.getByRole("button", { name: /Change rate for Carla Diaz/ })).toHaveCount(0);

  await page.getByRole("button", { name: "Add policy" }).click();
  await expect(page.getByRole("dialog")).toContainText("Add a policy");
  await checkPage(page);
});

test("managers and employees can't open Leave policies or schedule a rate", async ({
  context,
  page,
}) => {
  for (const [role, id] of [
    ["manager", USERS.ben],
    ["employee", USERS.ana],
  ] as const) {
    await signInAs(context, role, id);
    await page.goto("/policies");
    await expect(page).toHaveURL(/\/forbidden/);
    const res = await page.request.post("/api/policies", {
      data: {
        userId: USERS.ana,
        leaveTypeId: "10000000-0000-4000-8000-000000000001",
        accrualPerMonth: 2,
        effectiveFrom: "2027-01-01",
      },
    });
    expect(res.status()).toBe(403);
  }
});
