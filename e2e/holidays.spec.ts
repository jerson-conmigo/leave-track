import {
  daysFromToday,
  expect,
  expectNoHorizontalOverflow,
  expectTapTargets,
  expectVisibleFocus,
  future,
  seriousA11yViolations,
  signInAs,
  tabUntil,
  test,
  USERS,
} from "./helpers";
import type { Page } from "@playwright/test";

/**
 * TASK-038 Phase A — HR maintains the holiday calendar; leave is counted in working days with the
 * same rule in the form preview and on the server, and the stored count is what the lists show.
 * `future()` keeps reference weekdays: "2027-03-01" is a Monday, "2027-03-03" a Wednesday.
 */
async function checkPage(page: Page) {
  await expectNoHorizontalOverflow(page);
  await expectTapTargets(page);
  expect(await seriousA11yViolations(page)).toEqual([]);
}

test("HR adds a company holiday; the request form then counts it out, and the stored count shows", async ({
  context,
  page,
}) => {
  const monday = future("2027-03-01");
  const wednesday = future("2027-03-03");
  const friday = future("2027-03-05");

  await signInAs(context, "hr_admin", USERS.carla);
  await page.goto("/holidays");
  await checkPage(page);
  const add = page.getByRole("button", { name: "Add holiday" });
  await tabUntil(page, add);
  await expectVisibleFocus(add);
  await page.keyboard.press("Enter");
  const dialog = page.getByRole("dialog");
  await dialog.getByLabel("Date").fill(wednesday);
  await dialog.getByLabel("Name").fill("Founders' Day");
  await checkPage(page); // the open dialog (before the dropdown's popup)
  await dialog.getByLabel("Kind").click();
  await page.getByRole("option", { name: "Company holiday" }).click();
  await expect(page.getByRole("listbox")).toBeHidden();
  await dialog.getByRole("button", { name: "Add holiday" }).click();
  await expect(dialog).toBeHidden();
  await expect(add).toBeFocused();
  await expect(page.getByText("Founders' Day").first()).toBeVisible();
  await expect(page.getByText(/Added by Carla Diaz/).first()).toBeVisible();

  await signInAs(context, "employee", USERS.ana);
  await page.goto("/requests/new");
  await page.locator('main button[role="combobox"]').click();
  await page.getByRole("option", { name: /Vacation/ }).click();
  await page.locator('input[name="startDate"]').fill(monday);
  await page.locator('input[name="endDate"]').fill(friday);
  await expect(page.getByText("4 days requested (working days")).toBeVisible(); // Mon–Fri − Wed
  await page.locator('textarea[name="reason"]').fill("Family visit");
  await page.getByRole("button", { name: "Submit request" }).click();
  await expect(page.locator("[data-sonner-toast]")).toContainText("Request sent for approval");
  await page.goto("/requests");
  await expect(page.getByText("4 days").first()).toBeVisible();
});

test("a weekend-only range shows 'no working days' and the server refuses it", async ({
  context,
  page,
}) => {
  await signInAs(context, "employee", USERS.ana);
  await page.goto("/requests/new");
  await page.locator('main button[role="combobox"]').click();
  await page.getByRole("option", { name: /Vacation/ }).click();
  await page.locator('input[name="startDate"]').fill(future("2027-03-06")); // Saturday
  await page.locator('input[name="endDate"]').fill(future("2027-03-07")); // Sunday
  await expect(page.getByText("These dates have no working days")).toBeVisible();
  await checkPage(page);
  const res = await page.request.post("/api/leave-requests", {
    data: {
      leaveTypeId: "10000000-0000-4000-8000-000000000001",
      startDate: future("2027-03-06"),
      endDate: future("2027-03-07"),
      reason: "Weekend",
    },
  });
  expect(res.status()).toBe(400);
});

test("a future holiday can be removed (it stays listed); employees can't open Holidays", async ({
  context,
  page,
}) => {
  await signInAs(context, "hr_admin", USERS.carla);
  const created = await page.request.post("/api/holidays", {
    data: { date: daysFromToday(45), name: "Removable day", kind: "special_non_working" },
  });
  expect(created.status()).toBe(201);
  await page.goto("/holidays");
  await page
    .getByRole("button", { name: /Remove Removable day/ })
    .first()
    .click();
  await expect(page.locator("[data-sonner-toast]").first()).toContainText("Holiday removed");
  await page.reload(); // drop the toast before the axe scan
  await expect(page.getByText("Removed").first()).toBeVisible();
  await checkPage(page);

  await signInAs(context, "employee", USERS.ana);
  await page.goto("/holidays");
  await expect(page).toHaveURL(/\/forbidden/);
  const res = await page.request.post("/api/holidays", {
    data: { date: daysFromToday(46), name: "Nope", kind: "company" },
  });
  expect(res.status()).toBe(403);
});
