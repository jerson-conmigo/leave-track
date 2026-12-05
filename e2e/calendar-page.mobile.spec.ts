import type { APIRequestContext } from "@playwright/test";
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
 *  AC2 — the grid is a real table, everything is a link (keyboard), names for screen readers;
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

test("an employee sees only their own leave — and ?view=org changes nothing", async ({
  context,
  page,
}) => {
  const start = weekday(70);
  const month = await leaveOn(context, page.request, start, FOUR);
  await signInAs(context, "employee", USERS.ana);
  await page.goto(`/calendar?month=${month}&layout=list`);
  await expect(page.getByRole("heading", { name: "Calendar", level: 1 })).toBeVisible();
  const list = page.getByRole("list", { name: /Leave by day/ });
  await expect(list).toContainText("Ana Reyes");
  await expect(list).not.toContainText("Jordan Lee");
  await expect(list).not.toContainText("Sam");
  await expect(page.getByLabel("Person", { exact: true })).toHaveCount(0); // nobody to choose
  await expect(page.getByRole("link", { name: "My team" })).toHaveCount(0);

  await page.goto(`/calendar?view=org&month=${month}&layout=list`);
  await expect(page.getByRole("list", { name: /Leave by day/ })).not.toContainText("Jordan Lee");
});

test("a manager sees their direct reports — pending marked in words — and can pick one by name", async ({
  context,
  page,
}) => {
  const month = await leaveOn(context, page.request, weekday(70), FOUR);
  await signInAs(context, "manager", USERS.ben);
  await page.goto(`/calendar?month=${month}&layout=list`);
  const list = page.getByRole("list", { name: /Leave by day/ });
  for (const name of ["Ana Reyes", "Jordan Lee", "Priya Nair"])
    await expect(list).toContainText(name);
  await expect(list).not.toContainText("Sam"); // Maya's report
  await expect(list).toContainText("Pending approval"); // Priya's request, written out
  await expect(list).toContainText("Approved");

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
  await expect(page.getByRole("list", { name: /Leave by day/ })).toContainText("Jordan Lee");
  await expect(page.getByRole("list", { name: /Leave by day/ })).not.toContainText("Ana Reyes");

  // Someone outside the view can't be picked by editing the address.
  await page.goto(`/calendar?month=${month}&layout=list&person=${SAM}`);
  await expect(page.getByRole("list", { name: /Leave by day/ })).not.toContainText("Sam");
  await expect(page.getByRole("list", { name: /Leave by day/ })).toContainText("Ana Reyes");
});

test("an HR Admin sees the whole organisation, and can switch to just themselves", async ({
  context,
  page,
}) => {
  const month = await leaveOn(context, page.request, weekday(70), FOUR);
  await signInAs(context, "hr_admin", USERS.carla);
  await page.goto(`/calendar?month=${month}&layout=list`);
  const list = page.getByRole("list", { name: /Leave by day/ });
  for (const name of ["Ana Reyes", "Jordan Lee", "Priya Nair"])
    await expect(list).toContainText(name);
  await expect(list.getByText(/Sam /).first()).toBeVisible(); // Maya's report: HR sees everyone
  await page
    .getByRole("navigation", { name: "View" })
    .getByRole("link", { name: "My leave" })
    .click();
  await expect(page.getByRole("list", { name: /Leave by day/ })).toHaveCount(0); // Carla has no leave
  await expect(page.getByText("No leave this month")).toBeVisible();
});

test.describe("layouts", () => {
  test("a phone gets the list by default; ?layout=grid shows the compact table instead", async ({
    context,
    page,
  }) => {
    const month = await leaveOn(context, page.request, weekday(70), FOUR);
    await signInAs(context, "hr_admin", USERS.carla);
    await page.goto(`/calendar?month=${month}`);
    await expect(page.getByRole("list", { name: /Leave by day/ })).toBeVisible(); // default: list
    await expect(page.getByRole("table")).toHaveCount(0); // the grid isn't displayed on a phone

    await page.goto(`/calendar?month=${month}&layout=grid`);
    const table = page.getByRole("table");
    await expect(table).toBeVisible();
    await expect(page.getByRole("list", { name: /Leave by day/ })).toHaveCount(0);
    await expect(table.getByRole("columnheader")).toHaveText(
      ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"].map(
        (d) => new RegExp(d),
      ),
    );
    // A day with leave: a count that opens the day (name contains its visible text).
    const link = table.getByRole("link", { name: /4 people out on/ });
    await expect(link).toBeVisible();
    await expect(link).toContainText("4");
  });

  test("the grid and the list fit every viewport: no overflow (also at 200% text), 44px targets", async ({
    context,
    page,
  }) => {
    const month = await leaveOn(context, page.request, weekday(70), FOUR);
    await signInAs(context, "hr_admin", USERS.carla);
    for (const layout of ["grid", "list"]) {
      await page.goto(`/calendar?month=${month}&layout=${layout}`);
      await expect(
        page.getByRole(layout === "grid" ? "table" : "list", {
          name: layout === "grid" ? undefined : /Leave by day/,
        }),
      ).toBeVisible();
      await expectNoHorizontalOverflow(page);
      await expectTapTargets(page);
      await enlargeText(page);
      await expectNoHorizontalOverflow(page);
    }
  });

  test("weekends and holidays are written out, not just shaded", async ({ context, page }) => {
    await signInAs(context, "employee", USERS.ana);
    await page.goto("/calendar?month=2027-01&layout=grid"); // the sample New Year's Day holiday
    const table = page.getByRole("table");
    await expect(table.getByText("Hol", { exact: true })).toBeVisible(); // visible on a phone
    await expect(
      table.getByText(/Holiday: New Year's Day \(sample\), not counted as a leave day/),
    ).toBeAttached();
    await expect(table.getByText(/, Weekend, not counted as a leave day/).first()).toBeAttached();
  });
});

test.describe("on a wide screen", () => {
  test.use({ viewport: { width: 1100, height: 800 } });

  test("the grid is the default; cells list people, '+N more' opens the day, Close returns", async ({
    context,
    page,
  }) => {
    const start = weekday(70);
    const month = await leaveOn(context, page.request, start, FOUR);
    await signInAs(context, "hr_admin", USERS.carla);
    await page.goto(`/calendar?month=${month}`);
    const table = page.getByRole("table");
    await expect(table).toBeVisible(); // default on wide screens
    await expect(page.getByRole("list", { name: /Leave by day/ })).toHaveCount(0);

    const cell = table.getByRole("list", { name: /Leave on/ }).first();
    await expect(cell.getByRole("listitem")).toHaveCount(3); // at most three per cell
    const more = table.getByRole("link", { name: /\+1 more on/ });
    await expect(more).toBeVisible();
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

  test("keyboard: Tab to Next month, Enter, and the calendar moves on", async ({
    context,
    page,
  }) => {
    await signInAs(context, "manager", USERS.ben);
    await page.goto("/calendar?month=2026-12");
    const next = page.getByRole("link", { name: /Next month, January 2027/ });
    await tabUntil(page, next);
    await expectVisibleFocus(next);
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/month=2027-01/);
    await expect(page.getByRole("heading", { name: "January 2027", level: 2 })).toBeVisible();
  });

  test("Previous, Next and Today follow the Philippine calendar", async ({ context, page }) => {
    await signInAs(context, "employee", USERS.ana);
    await page.goto("/calendar?month=2031-07");
    await expect(page.getByRole("link", { name: /Previous month, June 2031/ })).toBeVisible();
    await expect(page.getByRole("link", { name: /Next month, August 2031/ })).toBeVisible();
    await page.getByRole("link", { name: /^Today/ }).click(); // back to the current Manila month
    await expect(page).toHaveURL(/month=\d{4}-\d{2}/);
    await expect(page).not.toHaveURL(/month=2031-07/);
    await expect(page.getByRole("link", { name: /^Today/ })).toHaveCount(0); // already there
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
      expect(await seriousA11yViolations(page), `${theme} ${layout}`).toEqual([]);
    }
  });
}

test("the page never shows a reason or decision note", async ({ context, page }) => {
  const month = await leaveOn(context, page.request, weekday(70), FOUR);
  await signInAs(context, "hr_admin", USERS.carla);
  for (const layout of ["grid", "list"]) {
    await page.goto(`/calendar?month=${month}&layout=${layout}`);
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
