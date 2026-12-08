import type { Page } from "@playwright/test";
import {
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
  await page.goto("/approvals?tab=work");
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
  await expect(page.getByText("Earned by approved weekend & holiday work")).toBeVisible();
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

  // TASK-059 (AC7): asking for more CTO than the 1 day earned says it can't be done — not the
  // accruing types' "you can still submit, HR will review it".
  await page.goto("/requests/new");
  await page.locator('main button[role="combobox"]').click();
  // TASK-062 (D2): the acronym is explained where employees pick it.
  await expect(page.getByRole("option", { name: /^CTO/ })).toContainText("CTO (time off in lieu)");
  await page.getByRole("option", { name: /^CTO/ }).click();
  await page.locator('input[name="startDate"]').fill(future("2027-04-05"));
  await page.locator('input[name="endDate"]').fill(future("2027-04-09")); // 5 working days
  await expect(page.getByText("Not enough CTO")).toBeVisible();
  await expect(page.getByText(/CTO can't go below zero — choose fewer days/)).toBeVisible();
  await expect(page.getByText(/You can still submit/)).toHaveCount(0);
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
  await page.getByRole("button", { name: /^Mark payroll done: Ana Reyes/ }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByLabel("Payroll reference (optional)").fill("PR-001");
  await dialog.getByRole("button", { name: "Mark payroll done" }).click();
  await expect(page.locator("[data-sonner-toast]").first()).toContainText(
    "Marked as done in payroll",
  );
  await page.reload();
  await expect(
    page.getByText(/Done in payroll — recorded by Carla Diaz .* PR-001/).first(),
  ).toBeVisible();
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

test("TASK-060: a leave day can't be claimed as work until HR records an exception; the manager is warned", async ({
  context,
  page,
}) => {
  // Ana's Sick leave (backdated) on a recent Monday–Tuesday; HR THEN makes Tuesday a holiday, so
  // the leave charged a day that is now eligible for a work request — a real conflict.
  const monday = recent(1);
  const tuesday = (() => {
    const d = new Date(`${monday}T00:00:00Z`);
    d.setUTCDate(d.getUTCDate() + 1);
    return d.toISOString().slice(0, 10);
  })();
  await signInAs(context, "employee", USERS.ana);
  await page.goto("/requests/new");
  await page.locator('main button[role="combobox"]').click();
  await page.getByRole("option", { name: /Sick/ }).click();
  await page.locator('input[name="startDate"]').fill(monday);
  await page.locator('input[name="endDate"]').fill(tuesday);
  await page.locator('textarea[name="reason"]').fill("Flu");
  await page.getByRole("button", { name: "Submit request" }).click();
  await expect(page.locator("[data-sonner-toast]").first()).toContainText(
    "Request sent for approval",
  );

  await signInAs(context, "hr_admin", USERS.carla);
  await page.goto("/holidays");
  await page.getByRole("button", { name: "Add holiday" }).click();
  const addDialog = page.getByRole("dialog");
  await addDialog.getByLabel("Date").fill(tuesday);
  await addDialog.getByLabel("Name").fill("Founders' Day");
  await addDialog.getByLabel("Kind").click();
  await page.getByRole("option", { name: "Company holiday" }).click();
  await addDialog.getByRole("button", { name: "Add holiday" }).click();
  await expect(addDialog).toBeHidden();

  const sendWork = async () => {
    await page.goto("/work-requests");
    await page.getByLabel("Date you worked").fill(tuesday);
    await page.getByLabel("Hours worked").fill("8");
    await page.getByText("Convert to paid time off (CTO)").click();
    await page.getByLabel("Why you worked").fill("Called in for the release");
    await page.getByRole("button", { name: "Send work request" }).click();
  };
  await signInAs(context, "employee", USERS.ana);
  await sendWork();
  await expect(page.getByText(/You're on pending Sick leave that day/)).toBeVisible();
  await checkPage(page);

  // TASK-045: the conflict queue lives on Payroll (HR-only; Weekend & holiday work is hidden
  // from people nobody can approve, like the only HR Admin).
  await signInAs(context, "hr_admin", USERS.carla);
  await page.goto("/payroll?tab=conflicts");
  await expect(
    page.getByRole("heading", { name: "Leave and work-request conflicts" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Record an exception" }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByLabel("Employee").selectOption({ label: "Ana Reyes" });
  await dialog.getByLabel("Date").fill(tuesday);
  await dialog.getByLabel("Reason").fill("Called in during sick leave — approved by HR");
  await checkPage(page);
  await dialog.getByRole("button", { name: "Record exception" }).click();
  await expect(page.locator("[data-sonner-toast]").first()).toContainText("Exception recorded");

  await signInAs(context, "employee", USERS.ana);
  await sendWork();
  await expect(page.locator("[data-sonner-toast]").first()).toContainText(
    "Work request sent for approval",
  );

  await signInAs(context, "manager", USERS.ben);
  await page.goto("/approvals?tab=work");
  const warning = page.getByRole("status").filter({ hasText: "Leave overlap:" }).first();
  await expect(warning).toContainText("Ana Reyes has pending Sick leave");
  await expect(warning).toContainText("HR has recorded an exception for this date.");
  await checkPage(page);
});
