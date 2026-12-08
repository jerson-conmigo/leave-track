import type { APIRequestContext, Page } from "@playwright/test";
import {
  daysFromToday,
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
 * TASK-048 (US-21) in a real browser (demo sign-in, mock store), at every mobile viewport:
 *  AC1 — each role sees exactly its scope (the page text names the view and how many people);
 *        a `?view=` the role can't open falls back to its own;
 *  AC2 — both charts are described images with a table holding the numbers; no horizontal
 *        overflow at 320px (also at 200% text), 44px targets, no serious axe violations in
 *        either theme.
 * The ledger-exact figures and the SQL scope are proven in tests/analytics (both stores).
 */
const VACATION = "10000000-0000-4000-8000-000000000001";
const SICK = "10000000-0000-4000-8000-000000000002";
const SAM = "00000000-0000-4000-8000-000000000104"; // Maya's report — not in Ben's team

/** A date `offset` days ahead, or the following Monday when that is a weekend. */
function weekday(offset: number): string {
  let t = Date.parse(`${daysFromToday(offset)}T00:00:00Z`);
  while ([0, 6].includes(new Date(t).getUTCDay())) t += 86_400_000;
  return new Date(t).toISOString().slice(0, 10);
}

/** Approved leave through the real API (submit as `who`, approve as Ben) — returns its year. */
async function approvedLeave(
  context: Parameters<typeof signInAs>[0],
  request: APIRequestContext,
  who: [string, string][],
) {
  const start = weekday(70);
  for (const [userId, typeId] of who) {
    await signInAs(context, "employee", userId);
    const res = await request.post("/api/leave-requests", {
      data: { leaveTypeId: typeId, startDate: start, endDate: start, reason: "Trip" },
    });
    expect(res.status()).toBe(201);
    const id = (await res.json()).data.request.id as string;
    await signInAs(context, "manager", USERS.ben);
    expect(
      (
        await request.post(`/api/leave-requests/${id}/decision`, { data: { decision: "approve" } })
      ).status(),
    ).toBe(200);
  }
  return Number(start.slice(0, 4));
}

const chartSurface = (page: Page) => page.locator(".recharts-surface").first();
const people = (n: number) => `${n} ${n === 1 ? "person" : "people"}`;

test("an employee sees only their own leave — and ?view=org changes nothing", async ({
  context,
  page,
}) => {
  await signInAs(context, "employee", USERS.ana);
  await page.goto("/analytics");
  await expect(page.getByRole("heading", { name: "Analytics", level: 1 })).toBeVisible();
  await expect(page.getByText(`My leave: ${people(1)}.`)).toBeVisible();
  await expect(page.getByRole("tab", { name: "My team" })).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Organisation" })).toHaveCount(0);

  await page.goto("/analytics?view=org&year=2026");
  await expect(page.getByText(`My leave: ${people(1)}.`)).toBeVisible(); // still only Ana
  await expect(page.getByText(/Organisation: /)).toHaveCount(0);
});

test("a manager sees their direct reports, or just themselves", async ({ context, page }) => {
  await signInAs(context, "manager", USERS.ben);
  await page.goto("/analytics");
  await expect(page.getByText(`My team: ${people(3)}.`)).toBeVisible(); // Ana, Jordan, Priya
  const view = page.getByRole("tablist", { name: "Analytics view" });
  await expect(view.getByRole("tab", { name: "My team" })).toHaveAttribute("aria-selected", "true");
  await view.getByRole("tab", { name: "My leave" }).click();
  await expect(page.getByText(`My leave: ${people(1)}.`)).toBeVisible();

  await page.goto("/analytics?view=org"); // a manager is never the organisation
  await expect(page.getByText(`My team: ${people(3)}.`)).toBeVisible();
  await expect(page.getByRole("link", { name: "Organisation" })).toHaveCount(0);
});

test("an HR Admin sees the organisation, or just themselves", async ({ context, page }) => {
  await signInAs(context, "hr_admin", USERS.carla);
  await page.goto("/analytics");
  await expect(page.getByText(/^Organisation: \d+ people\./)).toBeVisible();
  await page
    .getByRole("tablist", { name: "Analytics view" })
    .getByRole("tab", { name: "My leave" })
    .click();
  await expect(page.getByText(`My leave: ${people(1)}.`)).toBeVisible();
});

test("the charts are described images with their numbers in a table", async ({ context, page }) => {
  await signInAs(context, "hr_admin", USERS.carla);
  await page.goto("/analytics");
  for (const title of [/Leave days by month, \d{4}/, /Balance at the end of each month, \d{4}/]) {
    const chart = page.getByRole("img", { name: title });
    await expect(chart).toBeVisible();
    await expect(chart).toHaveAttribute("aria-describedby", /-chart-desc$/);
    await expect(chart.locator(".recharts-surface")).toBeVisible(); // the Recharts SVG rendered
  }
  const table = page.getByRole("table", { name: /Balance at the end of each month by type/ });
  await expect(table.getByRole("row")).toHaveCount(13); // header + 12 months
  await expect(page.getByRole("list", { name: "Leave types" }).first()).toBeVisible();
});

test("Analytics: no overflow (also at 200% text), 44px targets, no serious axe violations", async ({
  context,
  page,
}) => {
  await signInAs(context, "manager", USERS.ben);
  await page.goto("/analytics");
  await expect(chartSurface(page)).toBeVisible();
  await expectNoHorizontalOverflow(page);
  await expectTapTargets(page);
  expect(await seriousA11yViolations(page)).toEqual([]);
  await enlargeText(page);
  await expectNoHorizontalOverflow(page);
});

test("Analytics: dark theme passes axe (contrast)", async ({ context, page }) => {
  await signInAs(context, "hr_admin", USERS.carla);
  await context.addCookies([
    { name: "lt-theme", value: "dark", url: test.info().project.use.baseURL! },
  ]);
  await page.goto("/analytics");
  await expect(page.locator("html")).toHaveClass(/(^|\s)dark(\s|$)/);
  await expect(chartSurface(page)).toBeVisible();
  expect(await seriousA11yViolations(page)).toEqual([]);
});

test("whose leave: names in the picker, the charts' titles, the tooltip and the by-person table", async ({
  context,
  page,
}) => {
  const year = await approvedLeave(context, page.request, [
    [USERS.ana, VACATION],
    [USERS.jordan, SICK],
  ]);
  await signInAs(context, "manager", USERS.ben);
  await page.goto(`/analytics?year=${year}`);

  // The by-person chart names who took leave; the table lists full names and totals.
  const byPerson = page.getByRole("img", { name: /Leave days by person/ });
  await expect(byPerson).toBeVisible();
  const table = page.getByRole("table", { name: /Leave days by person and type/ });
  await expect(table.getByRole("row", { name: /Ana Reyes/ })).toBeVisible();
  await expect(table.getByRole("row", { name: /Jordan Lee/ })).toBeVisible();
  await expect(table.getByRole("row", { name: /Sam/ })).toHaveCount(0); // Maya's report: not in scope
  await expect(page.getByText(/Most leave in \d{4}: /)).toContainText("Ana Reyes");

  // Hovering the month with leave says who (names in the tooltip).
  await chartSurface(page).scrollIntoViewIfNeeded();
  const bars = page
    .getByRole("img", { name: /Leave days by month/ })
    .locator(".recharts-bar-rectangle");
  await bars.first().hover({ force: true });
  const tip = page.locator(".recharts-tooltip-wrapper", { hasText: "Who" });
  await expect(tip).toContainText("Ana Reyes");
  await expect(tip).toContainText("Jordan Lee");

  // Pick one person: both charts are titled with their name; the by-person chart goes away.
  const picker = page.getByLabel("Person", { exact: true });
  await picker.click();
  await expect(page.getByRole("option")).toHaveText([
    "Everyone in this view (3)",
    "Ana Reyes",
    "Jordan Lee",
    "Priya Nair",
  ]);
  await page.getByRole("option", { name: "Ana Reyes" }).click(); // TASK-070: applies at once
  await expect(page).toHaveURL(new RegExp(`person=${USERS.ana}`));
  await expect(page.getByText("Showing")).toContainText("Ana Reyes");
  await expect(page.getByRole("img", { name: /Leave days by month.*Ana Reyes/s })).toBeVisible();
  await expect(page.getByRole("img", { name: /Balance at the end.*Ana Reyes/s })).toBeVisible();
  await expect(page.getByRole("img", { name: /Leave days by person/ })).toHaveCount(0);
  await expect(page.getByLabel("Person", { exact: true })).toContainText("Ana Reyes");
});

test("whose leave: someone outside your view can't be picked by editing the address", async ({
  context,
  page,
}) => {
  const year = await approvedLeave(context, page.request, [[USERS.ana, VACATION]]);
  await signInAs(context, "manager", USERS.ben);
  await page.goto(`/analytics?year=${year}&person=${SAM}`);
  await expect(page.getByText(`My team: ${people(3)}.`)).toBeVisible(); // ignored: still the team
  await expect(page.getByText(/Showing/)).toHaveCount(0);
  await expect(page.getByText("Sam")).toHaveCount(0);
  // An employee has no picker at all, and a colleague's id changes nothing.
  await signInAs(context, "employee", USERS.ana);
  await page.goto(`/analytics?year=${year}&person=${USERS.jordan}`);
  await expect(page.getByLabel("Person", { exact: true })).toHaveCount(0);
  await expect(page.getByText(`My leave: ${people(1)}.`)).toBeVisible();
});

test("an HR Admin can pick anyone in the organisation by name", async ({ context, page }) => {
  const year = await approvedLeave(context, page.request, [[USERS.ana, VACATION]]);
  await signInAs(context, "hr_admin", USERS.carla);
  await page.goto(`/analytics?year=${year}`);
  const picker = page.getByLabel("Person", { exact: true });
  await picker.click();
  for (const name of ["Ana Reyes", "Ben Ortiz", "Maya Chen"]) {
    await expect(page.getByRole("option", { name })).toBeVisible();
  }
  await page.getByRole("option", { name: "Ana Reyes" }).click();
  await expect(page.getByText("Showing")).toContainText("Ana Reyes");
});

test("the nav lists Analytics for every role", async ({ context, page }) => {
  for (const [role, id] of [
    ["employee", USERS.ana],
    ["manager", USERS.ben],
    ["hr_admin", USERS.carla],
  ] as const) {
    await signInAs(context, role, id);
    await page.goto("/dashboard");
    // The sidebar (desktop) or the menu sheet (mobile) — both render a link to /analytics.
    await expect(page.locator('a[href="/analytics"]').first()).toBeAttached();
  }
});
