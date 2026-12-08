import type { APIRequestContext, Page } from "@playwright/test";
import {
  daysFromToday,
  enlargeText,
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
 * TASK-049 (US-22) in a real browser (demo sign-in, mock store), at every mobile viewport (375,
 * 320, landscape) and — for the wide layout — at desktop width:
 *  AC1 — each role sees exactly its scope; `?view=` / `?person=` can't widen it;
 *  AC2 — TASK-083: FullCalendar draws the month grid or the list; navigation is in the URL;
 *  AC3 — no horizontal overflow (also at 200% text), 44px targets, axe in light and dark.
 * Leave is created through the real API (submit, then approve as the manager).
 */
const VACATION = "10000000-0000-4000-8000-000000000001";
const SICK = "10000000-0000-4000-8000-000000000002";
const MAYA = "00000000-0000-4000-8000-000000000012";
const SAM = "00000000-0000-4000-8000-000000000104";
const PRIYA = "00000000-0000-4000-8000-000000000103";

/** A date `offset` days ahead, or the following Monday when that is a weekend. */
function weekday(offset: number): string {
  let t = Date.parse(`${daysFromToday(offset)}T00:00:00Z`);
  while ([0, 6].includes(new Date(t).getUTCDay())) t += 86_400_000;
  return new Date(t).toISOString().slice(0, 10);
}

type Who = { userId: string; typeId?: string; approver?: "ben" | "maya" | null };
/** Submit each as themselves on `start`, then approve (or leave pending). Returns the month. */
async function leaveOn(
  context: Parameters<typeof signInAs>[0],
  request: APIRequestContext,
  start: string,
  who: Who[],
) {
  for (const w of who) {
    await signInAs(context, "employee", w.userId);
    const res = await request.post("/api/leave-requests", {
      data: {
        leaveTypeId: w.typeId ?? VACATION,
        startDate: start,
        endDate: start,
        reason: "SECRET-REASON-e2e",
      },
    });
    expect(res.status()).toBe(201);
    if (!w.approver) continue;
    const id = (await res.json()).data.request.id as string;
    await signInAs(context, "manager", w.approver === "maya" ? MAYA : USERS.ben);
    expect(
      (
        await request.post(`/api/leave-requests/${id}/decision`, { data: { decision: "approve" } })
      ).status(),
    ).toBe(200);
  }
  return start.slice(0, 7);
}
const FOUR: Who[] = [
  { userId: USERS.ana, approver: "ben" },
  { userId: USERS.jordan, typeId: SICK, approver: "ben" },
  { userId: PRIYA }, // pending
  { userId: SAM, approver: "maya" },
];

const cal = (page: Page) => page.getByTestId("leave-calendar");
const chips = (page: Page) => cal(page).locator(".lt-event");

test("an employee sees only their own leave — and ?view=org changes nothing", async ({
  context,
  page,
}) => {
  const start = weekday(70);
  const month = await leaveOn(context, page.request, start, FOUR);
  await signInAs(context, "employee", USERS.ana);
  await page.goto(`/calendar?month=${month}&layout=list`);
  await expect(page.getByRole("heading", { name: "Calendar", level: 1 })).toBeVisible();
  await expect(cal(page).locator(".fc-list")).toBeVisible();
  await expect(cal(page)).toContainText("Ana Reyes");
  await expect(cal(page)).not.toContainText("Jordan Lee");
  await expect(cal(page)).not.toContainText("Sam");
  await expect(page.getByLabel("Person", { exact: true })).toHaveCount(0); // nobody to choose
  await expect(page.getByRole("tab", { name: "My team" })).toHaveCount(0);

  await page.goto(`/calendar?view=org&month=${month}&layout=list`);
  await expect(cal(page).locator(".fc-list")).toBeVisible();
  await expect(cal(page)).not.toContainText("Jordan Lee");
});

test("a manager sees their direct reports — pending marked in words — and can pick one by name", async ({
  context,
  page,
}) => {
  const month = await leaveOn(context, page.request, weekday(70), FOUR);
  await signInAs(context, "manager", USERS.ben);
  await page.goto(`/calendar?month=${month}&layout=list`);
  for (const name of ["Ana Reyes", "Jordan Lee", "Priya Nair"])
    await expect(cal(page)).toContainText(name);
  await expect(cal(page)).not.toContainText("Sam"); // Maya's report
  await expect(chips(page).filter({ hasText: "Priya Nair" })).toContainText(/pending/i); // in words
  await expect(chips(page).filter({ hasText: "Ana Reyes" })).toContainText(/approved/i);

  const picker = page.getByLabel("Person", { exact: true });
  await picker.click();
  await expect(page.getByRole("option")).toHaveText([
    "Everyone in this view (3)",
    "Ana Reyes",
    "Jordan Lee",
    "Priya Nair",
  ]);
  await page.getByRole("option", { name: "Jordan Lee" }).click(); // TASK-070: applies at once
  await expect(page).toHaveURL(/person=/);
  await expect(cal(page)).toContainText("Jordan Lee");
  await expect(cal(page)).not.toContainText("Ana Reyes");

  // Someone outside the view can't be picked by editing the address.
  await page.goto(`/calendar?month=${month}&layout=list&person=${SAM}`);
  await expect(cal(page)).not.toContainText("Sam");
  await expect(cal(page)).toContainText("Ana Reyes");
});

test("an HR Admin sees the whole organisation, and can switch to just themselves", async ({
  context,
  page,
}) => {
  const month = await leaveOn(context, page.request, weekday(70), FOUR);
  await signInAs(context, "hr_admin", USERS.carla);
  await page.goto(`/calendar?month=${month}&layout=list`);
  for (const name of ["Ana Reyes", "Jordan Lee", "Priya Nair"])
    await expect(cal(page)).toContainText(name);
  await expect(cal(page)).toContainText("Sam"); // Maya's report: HR sees everyone
  await page
    .getByRole("tablist", { name: "Calendar view" })
    .getByRole("tab", { name: "My leave" })
    .click();
  await expect(page).toHaveURL(/view=me/);
  await expect(chips(page)).toHaveCount(0); // Carla has no leave
  await expect(cal(page)).toContainText("Nobody in this view is on leave this month");
});

test.describe("layouts", () => {
  test("a phone gets the list by default; ?layout=grid shows the month grid instead", async ({
    context,
    page,
  }) => {
    const month = await leaveOn(context, page.request, weekday(70), FOUR);
    await signInAs(context, "hr_admin", USERS.carla);
    await page.goto(`/calendar?month=${month}`);
    await expect(cal(page).locator(".fc-list")).toBeVisible(); // default: list
    await expect(cal(page).locator(".fc-daygrid")).toHaveCount(0);

    await page.goto(`/calendar?month=${month}&layout=grid`);
    await expect(cal(page).locator(".fc-daygrid")).toBeVisible();
    await expect(cal(page).locator(".fc-list")).toHaveCount(0);
    const heads = cal(page).locator(".fc-col-header-cell");
    await expect(heads).toHaveCount(7);
    await expect(heads.first()).toContainText("Mon"); // Monday first
    await expect(chips(page).first()).toBeVisible();
  });

  test("the toolbar switches layout and keeps it in the URL", async ({ context, page }) => {
    const month = await leaveOn(context, page.request, weekday(70), FOUR);
    await signInAs(context, "hr_admin", USERS.carla);
    await page.goto(`/calendar?month=${month}&layout=list`);
    const gridButton = cal(page).getByRole("button", { name: "Month grid" });
    const listButton = cal(page).getByRole("button", { name: "List" });
    await expect(listButton).toHaveClass(/fc-button-active/); // the open one is marked
    await expect(gridButton).not.toHaveClass(/fc-button-active/);
    await gridButton.click();
    await expect(page).toHaveURL(/layout=grid/);
    await expect(gridButton).toHaveClass(/fc-button-active/);
    // The arrows are SVG masks (the CSP blocks FullCalendar's icon font): they must have a size.
    const arrow = await cal(page)
      .locator(".fc-next-button .fc-icon")
      .evaluate((el) => ({
        w: el.getBoundingClientRect().width,
        mask: getComputedStyle(el).maskImage,
      }));
    expect(arrow.w).toBeGreaterThan(8);
    expect(arrow.mask).toContain("svg");
    await expect(cal(page).locator(".fc-daygrid")).toBeVisible();
    await page.reload(); // a refresh keeps it
    await expect(cal(page).locator(".fc-daygrid")).toBeVisible();
  });

  test("the grid and the list fit every viewport: no overflow (also at 200% text), 44px targets", async ({
    context,
    page,
  }) => {
    const month = await leaveOn(context, page.request, weekday(70), FOUR);
    await signInAs(context, "hr_admin", USERS.carla);
    for (const layout of ["grid", "list"]) {
      await page.goto(`/calendar?month=${month}&layout=${layout}`);
      await expect(cal(page).locator(layout === "grid" ? ".fc-daygrid" : ".fc-list")).toBeVisible();
      await expectNoHorizontalOverflow(page);
      await expectTapTargets(page);
      await enlargeText(page);
      await expectNoHorizontalOverflow(page);
    }
  });

  test("weekends and holidays are written out, not just shaded", async ({ context, page }) => {
    await signInAs(context, "employee", USERS.ana);
    await page.goto("/calendar?month=2027-01&layout=grid"); // the sample New Year's Day holiday
    const grid = cal(page).locator(".fc-daygrid");
    await expect(grid.getByText("Hol", { exact: true })).toBeVisible(); // visible on a phone
    await expect(grid.getByText(/Holiday: New Year's Day \(sample\)/)).toBeAttached();
    await expect(grid.getByText(/Weekend, not counted as a leave day/).first()).toBeAttached();
  });
});

test.describe("on a wide screen", () => {
  test.use({ viewport: { width: 1100, height: 800 } });

  test("the grid is the default; cells show three people, '+N more' opens the day, Close returns", async ({
    context,
    page,
  }) => {
    const start = weekday(70);
    const month = await leaveOn(context, page.request, start, FOUR);
    await signInAs(context, "hr_admin", USERS.carla);
    await page.goto(`/calendar?month=${month}`);
    await expect(cal(page).locator(".fc-daygrid")).toBeVisible(); // default on wide screens

    const day = cal(page).locator(`.fc-daygrid-day[data-date="${start}"]`);
    // At most three per cell: FullCalendar keeps the rest behind "+N more".
    await expect(day.locator(".fc-daygrid-more-link")).toBeVisible(); // layout is done
    const shown = await day
      .locator('.fc-daygrid-event-harness:not([style*="hidden"]) .lt-event')
      .count();
    expect(shown).toBeGreaterThan(0);
    expect(shown).toBeLessThanOrEqual(3);
    const more = day.locator(".fc-daygrid-more-link");
    await expect(more).toHaveText(/^\+\d+ more$/);
    await more.click();
    await expect(page).toHaveURL(new RegExp(`day=${start}`));
    const detail = page.getByRole("region", { name: new RegExp(start.slice(8)) });
    for (const n of ["Ana Reyes", "Jordan Lee", "Priya Nair"])
      await expect(detail).toContainText(n);
    await expect(detail).toContainText("Sam");
    await expect(detail).toContainText("Pending approval");
    await detail.getByRole("link", { name: /Close/ }).click();
    await expect(page).not.toHaveURL(/day=/);
  });

  test("clicking a day opens it, and a refresh keeps it", async ({ context, page }) => {
    const start = weekday(70);
    const month = await leaveOn(context, page.request, start, FOUR);
    await signInAs(context, "hr_admin", USERS.carla);
    await page.goto(`/calendar?month=${month}`);
    await cal(page).locator(`.fc-daygrid-day[data-date="${start}"] .fc-daygrid-day-top`).click();
    await expect(page).toHaveURL(new RegExp(`day=${start}`));
    await page.reload();
    await expect(page.getByRole("region", { name: new RegExp(start.slice(8)) })).toBeVisible();
  });

  test("keyboard: Tab to Next month, Enter, and the calendar moves on", async ({
    context,
    page,
  }) => {
    await signInAs(context, "manager", USERS.ben);
    await page.goto("/calendar?month=2026-12");
    const next = cal(page).getByRole("button", { name: "Next month" });
    await tabUntil(page, next);
    await expectVisibleFocus(next);
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/month=2027-01/);
    await expect(cal(page).getByRole("heading", { name: "January 2027" })).toBeVisible();
  });

  test("Previous, Next and Today follow the Philippine calendar", async ({ context, page }) => {
    await signInAs(context, "employee", USERS.ana);
    await page.goto("/calendar?month=2031-07");
    await expect(cal(page).getByRole("heading", { name: "July 2031" })).toBeVisible();
    await cal(page).getByRole("button", { name: "Previous month" }).click();
    await expect(page).toHaveURL(/month=2031-06/);
    await cal(page).getByRole("button", { name: "Today" }).click(); // back to the current Manila month
    await expect(page).toHaveURL(/month=\d{4}-\d{2}/);
    await expect(page).not.toHaveURL(/month=2031-0[67]/);
    await expect(cal(page).getByRole("button", { name: "Today" })).toBeDisabled(); // already there
  });
});

for (const theme of ["light", "dark"] as const) {
  test(`accessibility: no serious axe violations (${theme}), grid and list`, async ({
    context,
    page,
  }) => {
    const month = await leaveOn(context, page.request, weekday(70), FOUR);
    await signInAs(context, "hr_admin", USERS.carla);
    if (theme === "dark") {
      await context.addCookies([
        { name: "lt-theme", value: "dark", url: test.info().project.use.baseURL! },
      ]);
    }
    for (const layout of ["grid", "list"]) {
      await page.goto(`/calendar?month=${month}&layout=${layout}`);
      if (theme === "dark") await expect(page.locator("html")).toHaveClass(/(^|\s)dark(\s|$)/);
      await expect(page.getByRole("heading", { name: "Calendar", level: 1 })).toBeVisible();
      await expect(chips(page).first()).toBeVisible();
      expect(await seriousA11yViolations(page), `${theme} ${layout}`).toEqual([]);
    }
  });
}

test("the page never shows a reason or decision note", async ({ context, page }) => {
  const month = await leaveOn(context, page.request, weekday(70), FOUR);
  await signInAs(context, "hr_admin", USERS.carla);
  for (const layout of ["grid", "list"]) {
    await page.goto(`/calendar?month=${month}&layout=${layout}`);
    await expect(chips(page).first()).toBeVisible();
    expect(await page.content()).not.toContain("SECRET-REASON-e2e");
  }
});

test("the nav lists Calendar for every role", async ({ context, page }) => {
  for (const [role, id] of [
    ["employee", USERS.ana],
    ["manager", USERS.ben],
    ["hr_admin", USERS.carla],
  ] as const) {
    await signInAs(context, role, id);
    await page.goto("/dashboard");
    await expect(page.locator('a[href="/calendar"]').first()).toBeAttached();
  }
});
