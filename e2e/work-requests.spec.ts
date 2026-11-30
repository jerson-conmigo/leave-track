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
 * TASK-038 Phase B — Holiday / Rest Day Work Requests in a real browser (mock store): the
 * employee asks for CTO or cash, the manager decides on /approvals, CTO shows on the balance,
 * HR processes cash on /payroll. Work dates are recent past Saturdays / Sundays.
 */
function recent(dow: number): string {
  const d = new Date(`${new Date().toISOString().slice(0, 10)}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() - 2);
  while (d.getUTCDay() !== dow) d.setUTCDate(d.getUTCDate() - 1);
  return d.toISOString().slice(0, 10);
}
const SAT = recent(6);
const SUN = recent(0);
const TUE = recent(2);

async function checkPage(page: Page) {
  await expectNoHorizontalOverflow(page);
  await expectTapTargets(page);
  expect(await seriousA11yViolations(page)).toEqual([]);
}

test("employee asks for CTO for weekend work; the manager approves; the CTO balance shows it", async ({
  context,
  page,
}) => {
  await signInAs(context, "employee", USERS.ana);
  await page.goto("/work-requests");
  await checkPage(page);
  const date = page.getByLabel("Date you worked");
  await date.fill(TUE);
  await expect(page.getByText(/An ordinary working day/)).toBeVisible();
  await date.fill(SAT);
  await expect(page.getByText("Weekend / rest day", { exact: true })).toBeVisible();
  await page.getByLabel("Hours worked").fill("8");
  await page.getByText("Convert to paid time off (CTO)").click(); // the label is the target
  await expect(page.getByRole("radio", { name: /Convert to paid time off/ })).toBeChecked();
  await page.getByLabel("Why you worked").fill("Release weekend");
  await checkPage(page);
  await page.getByRole("button", { name: "Send work request" }).click();
  await expect(page.locator("[data-sonner-toast]").first()).toContainText(
    "Work request sent for approval",
  );
  await page.reload();
  await expect(page.getByRole("list", { name: "Work requests" })).toContainText("Pending");

  await signInAs(context, "manager", USERS.ben);
  await page.goto("/approvals");
  const approve = page.getByRole("button", { name: /^Approve work request: Ana Reyes/ }).first();
  await tabUntil(page, approve);
  await expectVisibleFocus(approve);
  await page.keyboard.press("Enter");
  const dialog = page.getByRole("dialog");
  await expect(dialog).toContainText("Approving adds CTO");
  await dialog.getByRole("button", { name: "Approve" }).click();
  await expect(page.locator("[data-sonner-toast]").first()).toContainText("Work request approved");

  await signInAs(context, "employee", USERS.ana);
  await page.goto("/balance");
  await expect(page.getByText("From approved holiday work")).toBeVisible();
  await page.goto("/work-requests");
  await expect(page.getByText("1 day of CTO credited").first()).toBeVisible();
  await page
    .getByRole("button", { name: /^History of work request/ })
    .first()
    .click();
  await expect(page.getByRole("list", { name: "Work request history" })).toContainText(
    "Approved — Ben Ortiz",
  );
  await checkPage(page);
});

test("cash compensation: approved by the manager, processed by HR on /payroll", async ({
  context,
  page,
}) => {
  await signInAs(context, "employee", USERS.ana);
  const created = await page.request.post("/api/work-requests", {
    data: { workDate: SUN, hours: 4, compensation: "cash", reason: "Support call" },
  });
  expect(created.status()).toBe(201);
  const { data } = (await created.json()) as { data: { request: { id: string } } };

  await signInAs(context, "manager", USERS.ben);
  const decided = await page.request.post(`/api/work-requests/${data.request.id}/decision`, {
    data: { decision: "approve" },
  });
  expect(decided.status()).toBe(200);

  await signInAs(context, "hr_admin", USERS.carla);
  await page.goto("/payroll");
  await checkPage(page);
  await page.getByRole("button", { name: /^Mark processed: Ana Reyes/ }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByLabel("Payroll reference (optional)").fill("PR-001");
  await dialog.getByRole("button", { name: "Mark processed" }).click();
  await expect(page.locator("[data-sonner-toast]").first()).toContainText("Marked processed");
  await page.reload();
  await expect(page.getByText(/Processed by Carla Diaz .* PR-001/).first()).toBeVisible();
  await checkPage(page);
});

test("employees and managers can't open Payroll; a manager can't approve their own request", async ({
  context,
  page,
}) => {
  for (const [role, id] of [
    ["employee", USERS.ana],
    ["manager", USERS.ben],
  ] as const) {
    await signInAs(context, role, id);
    await page.goto("/payroll");
    await expect(page).toHaveURL(/\/forbidden/);
  }
  const own = await page.request.post("/api/work-requests", {
    data: { workDate: SAT, hours: 2, compensation: "cto", reason: "Deploy" },
  });
  expect(own.status()).toBe(201);
  const { data } = (await own.json()) as { data: { request: { id: string } } };
  const res = await page.request.post(`/api/work-requests/${data.request.id}/decision`, {
    data: { decision: "approve" },
  });
  expect(res.status()).toBe(403);
});
