import type { BrowserContext, Page } from "@playwright/test";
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
 * TASK-032 (US-09) — HR proposes a negative-balance resolution in a real browser (mock store,
 * production build). Sam's Vacation goes to −1.25 when Maya approves his 5-day request.
 */
const SAM = "00000000-0000-4000-8000-000000000104";
const MAYA = "00000000-0000-4000-8000-000000000012";
const SAM_VACATION_REQUEST = "20000000-0000-4000-8000-000000000007";

async function samInDeficit(context: BrowserContext, page: Page) {
  await signInAs(context, "manager", MAYA);
  const res = await page.request.post(`/api/leave-requests/${SAM_VACATION_REQUEST}/decision`, {
    data: { decision: "approve" },
  });
  expect(res.status()).toBe(200);
}

test("HR proposes by keyboard; the row moves to Awaiting employee; Sam is notified (AC1, AC3)", async ({
  context,
  page,
}) => {
  await samInDeficit(context, page);
  await signInAs(context, "hr_admin", USERS.carla);
  await page.goto("/resolutions");
  await expect(page.getByRole("tab", { name: /Needs proposal/ })).toHaveAttribute(
    "aria-selected",
    "true",
  );
  const propose = page
    .getByRole("button", { name: /Propose a resolution for Sam .*, Vacation/ })
    .first();
  await propose.focus();
  await page.keyboard.press("Enter");
  const dialog = page.getByRole("dialog");
  await expect(dialog).toContainText("1.25 days below zero");
  await expect(dialog.getByRole("status")).toContainText("Total 1.25 days of 1.25 days");
  await dialog.getByRole("button", { name: "Send proposal" }).press("Enter");
  await expect(page.locator("[data-sonner-toast]")).toContainText("Proposal sent");
  await expect(dialog).toBeHidden();
  await expect(page.getByRole("button", { name: /Propose a resolution for Sam/ })).toHaveCount(0);

  await page.getByRole("tab", { name: /Awaiting employee/ }).click();
  await expect(page.getByText("1.25 days unpaid").first()).toBeVisible();

  await signInAs(context, "employee", SAM);
  await page.goto("/notifications");
  await expect(
    page.getByText(/HR proposed how to resolve your Vacation deficit of 1.25 days/),
  ).toBeVisible();
});

test("the dialog rejects a split that doesn't add up, without sending (AC2)", async ({
  context,
  page,
}) => {
  await samInDeficit(context, page);
  await signInAs(context, "hr_admin", USERS.carla);
  await page.goto("/resolutions");
  await page
    .getByRole("button", { name: /Propose a resolution for Sam/ })
    .first()
    .click();
  const dialog = page.getByRole("dialog");
  await dialog.getByLabel("Convert to Unpaid (days)").fill("1");
  await dialog.getByRole("button", { name: "Send proposal" }).click();
  await expect(dialog.getByRole("alert")).toContainText("must add up to 1.25 days");
  await expect(dialog).toBeVisible();
});

test("managers and employees can't open Resolutions (AC4)", async ({ context, page }) => {
  for (const [role, id] of [
    ["manager", USERS.ben],
    ["employee", USERS.ana],
  ] as const) {
    await signInAs(context, role, id);
    await page.goto("/resolutions");
    await expect(page).toHaveURL(/\/forbidden/);
    const res = await page.request.post("/api/resolutions", {
      data: {
        userId: SAM,
        leaveTypeId: "10000000-0000-4000-8000-000000000001",
        unpaidDays: 1,
        recoveryDays: 0,
      },
    });
    expect(res.status()).toBe(403);
  }
});

test("mobile: no overflow, 44px targets, no serious axe violations on each tab", async ({
  context,
  page,
}) => {
  await samInDeficit(context, page);
  await signInAs(context, "hr_admin", USERS.carla);
  for (const tab of ["needs", "awaiting", "declined", "history"]) {
    await page.goto(`/resolutions?tab=${tab}`);
    await expectNoHorizontalOverflow(page);
    await expectTapTargets(page);
    expect(await seriousA11yViolations(page)).toEqual([]);
  }
  await page.goto("/resolutions");
  await page
    .getByRole("button", { name: /Propose a resolution for Sam/ })
    .first()
    .click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await expectNoHorizontalOverflow(page);
  expect(await seriousA11yViolations(page)).toEqual([]);
});

// ── TASK-033 (US-10): the employee responds; HR re-proposes once or decides ──────────────────
const VACATION = "10000000-0000-4000-8000-000000000001";
async function proposed(context: BrowserContext, page: Page) {
  await samInDeficit(context, page);
  await signInAs(context, "hr_admin", USERS.carla);
  const res = await page.request.post("/api/resolutions", {
    data: { userId: SAM, leaveTypeId: VACATION, unpaidDays: 1.25, recoveryDays: 0 },
  });
  expect(res.status()).toBe(201);
}

test("Sam accepts on /balance; the amounts apply and HR is notified (US-10 AC1)", async ({
  context,
  page,
}) => {
  await proposed(context, page);
  await signInAs(context, "employee", SAM);
  await page.goto("/balance");
  const card = page.getByRole("region", { name: "You've used more leave than you had" });
  await expect(card).toContainText("1.25 days counted as unpaid leave");
  await card.getByRole("button", { name: "Accept" }).click();
  await page.getByRole("alertdialog").getByRole("button", { name: "Accept resolution" }).click();
  await expect(page.locator("[data-sonner-toast]")).toContainText("Resolution accepted");
  await expect(card).toContainText("You accepted. Applied: 1.25 days counted as unpaid leave");
  await expect(card.getByRole("button", { name: "Accept" })).toHaveCount(0);

  await signInAs(context, "hr_admin", USERS.carla);
  await page.goto("/notifications");
  await expect(page.getByText(/accepted the Vacation resolution/)).toBeVisible();
});

test("decline → re-propose → decline → final decision (US-10 AC2, AC3)", async ({
  context,
  page,
}) => {
  await proposed(context, page);
  const declineOnBalance = async (reason: string) => {
    await signInAs(context, "employee", SAM);
    await page.goto("/balance");
    await page.getByRole("button", { name: "Decline" }).click();
    const dialog = page.getByRole("dialog");
    await dialog.getByRole("button", { name: "Decline resolution" }).click();
    await expect(dialog.getByRole("alert")).toContainText("at least 3 characters");
    await dialog.getByLabel("Reason for declining").fill(reason);
    await dialog.getByRole("button", { name: "Decline resolution" }).click();
    await expect(page.locator("[data-sonner-toast]")).toContainText("HR will review it");
  };
  await declineOnBalance("I'd rather recover it");

  await signInAs(context, "hr_admin", USERS.carla);
  await page.goto("/resolutions?tab=declined");
  await expect(page.getByText("“I'd rather recover it”")).toBeVisible();
  await page.getByRole("button", { name: /Re-propose for Sam/ }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Send second proposal" }).click();
  await expect(page.locator("[data-sonner-toast]")).toContainText("Second proposal sent");

  await declineOnBalance("Still no, sorry");

  await signInAs(context, "hr_admin", USERS.carla);
  await page.goto("/resolutions?tab=declined");
  await expect(page.getByRole("button", { name: /Re-propose for Sam/ })).toHaveCount(0);
  await page.getByRole("button", { name: /Final decision for Sam/ }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByLabel("Reason for the decision").fill("Policy: convert after two declines");
  await dialog.getByRole("button", { name: "Record final decision" }).click();
  await expect(page.locator("[data-sonner-toast]")).toContainText("Final decision recorded");

  await signInAs(context, "employee", SAM);
  await page.goto("/balance");
  await expect(
    page.getByRole("region", { name: "You've used more leave than you had" }),
  ).toContainText("HR's final decision: Policy: convert after two declines");
});

test("mobile: the card and the declined review have no overflow, 44px targets, no serious axe", async ({
  context,
  page,
}) => {
  await proposed(context, page);
  await signInAs(context, "employee", SAM);
  await page.goto("/balance");
  await expectNoHorizontalOverflow(page);
  await expectTapTargets(page);
  expect(await seriousA11yViolations(page)).toEqual([]);
  await page.getByRole("button", { name: "Decline" }).click();
  await page.getByRole("dialog").getByLabel("Reason for declining").fill("Not this way");
  await page.getByRole("dialog").getByRole("button", { name: "Decline resolution" }).click();
  await expect(page.locator("[data-sonner-toast]")).toBeVisible();

  await signInAs(context, "hr_admin", USERS.carla);
  await page.goto("/resolutions?tab=declined");
  await expectNoHorizontalOverflow(page);
  await expectTapTargets(page);
  expect(await seriousA11yViolations(page)).toEqual([]);
  const reopen = page.getByRole("button", { name: /Re-propose for Sam/ });
  await reopen.click();
  await page.keyboard.press("Escape");
  await expect(reopen).toBeFocused();
});

// ── TASK-036 (US-12 AC3): visibility — banner, countdown, schedule, annotation, audit ────────
/** First day of next month (UTC) — the earliest recovery start (TASK-032 validation). */
function nextMonth(): string {
  const d = new Date();
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 1)).toISOString().slice(0, 10);
}

async function checkPage(page: Page) {
  await expectNoHorizontalOverflow(page);
  await expectTapTargets(page);
  expect(await seriousA11yViolations(page)).toEqual([]);
}

test("deficit: dashboard banner and the overdrawn-request note, keyboard reachable (AC3)", async ({
  context,
  page,
}) => {
  await samInDeficit(context, page);
  await signInAs(context, "employee", SAM);
  await page.goto("/dashboard");
  await expect(page.getByText("Your Vacation balance is below zero")).toBeVisible();
  await expect(page.getByText("Vacation: 1.25 days below zero")).toBeVisible();
  const balanceLink = page.getByRole("link", { name: "See your balance" });
  await tabUntil(page, balanceLink);
  await expectVisibleFocus(balanceLink);
  await checkPage(page);

  await page.goto("/requests");
  await expect(page.getByText("This approval took your balance below zero.").first()).toBeVisible();
  const note = page.getByRole("link", { name: "See resolution" }).first();
  await tabUntil(page, note);
  await expectVisibleFocus(note);
  await checkPage(page);

  await page.goto("/balance");
  await expect(page.getByText("Below zero by 1.25 days.")).toBeVisible();
  await checkPage(page);
});

test("open proposal → countdown on the dashboard and /balance; accepted → recovery schedule (AC1, AC3)", async ({
  context,
  page,
}) => {
  await samInDeficit(context, page);
  await signInAs(context, "hr_admin", USERS.carla);
  const res = await page.request.post("/api/resolutions", {
    data: {
      userId: SAM,
      leaveTypeId: VACATION,
      unpaidDays: 0.25,
      recoveryDays: 1,
      recoveryStartPeriod: nextMonth(),
      recoveryMonths: 1,
    },
  });
  expect(res.status()).toBe(201);

  await signInAs(context, "employee", SAM);
  await page.goto("/dashboard");
  const countdown = /\((\d+ days?|less than a day) left\)/;
  await expect(page.getByText(/Action needed: your Vacation balance/)).toBeVisible();
  await expect(page.getByText(countdown).first()).toBeVisible();
  const review = page.getByRole("link", { name: "Review the proposal" });
  await tabUntil(page, review);
  await expectVisibleFocus(review);
  await checkPage(page);

  await page.goto("/balance");
  const card = page.getByRole("region", { name: "You've used more leave than you had" });
  await expect(card).toContainText(countdown);
  await card.getByRole("button", { name: "Accept" }).click();
  await page.getByRole("alertdialog").getByRole("button", { name: "Accept resolution" }).click();
  await expect(page.locator("[data-sonner-toast]")).toContainText("Resolution accepted");
  await expect(card).toContainText("0.25 days counted as unpaid leave");
  const schedule = card.getByRole("list", { name: "Recovery schedule" });
  await expect(schedule).toContainText("1 day");
  await expect(schedule).toContainText("Upcoming");
  await expect(card).toContainText("1 day still to be taken from your future monthly leave.");
  await page.reload(); // the success toast is not part of the state under test
  await expect(card.getByRole("list", { name: "Recovery schedule" })).toBeVisible();
  await checkPage(page);
});

test("HR audit lists resolution events with actor, amounts and reason (AC2)", async ({
  context,
  page,
}) => {
  await samInDeficit(context, page);
  await signInAs(context, "hr_admin", USERS.carla);
  const res = await page.request.post("/api/resolutions", {
    data: { userId: SAM, leaveTypeId: VACATION, unpaidDays: 1.25, recoveryDays: 0 },
  });
  expect(res.status()).toBe(201);
  const { data } = (await res.json()) as { data: { resolution: { id: string } } };

  await signInAs(context, "employee", SAM);
  const decline = await page.request.post(`/api/resolutions/${data.resolution.id}/decline`, {
    data: { reason: "Recover it instead" },
  });
  expect(decline.status()).toBe(200);

  await signInAs(context, "hr_admin", USERS.carla);
  await page.goto("/audit?tab=resolutions");
  const section = page.getByRole("region", { name: "Resolution events" });
  await expect(section).toContainText("Proposed");
  await expect(section).toContainText("Declined");
  await expect(section).toContainText("Recover it instead");
  await expect(section).toContainText("Carla Diaz");
  await expect(section).toContainText("1.25 days to Unpaid");
  await checkPage(page);
});
