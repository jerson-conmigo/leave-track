import type { APIRequestContext, BrowserContext, Page } from "@playwright/test";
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
 * TASK-050 (US-23) in a real browser (demo sign-in, mock store) at 375, 320 and landscape:
 *  AC1 — filters combine, live in the URL, survive reload/Back, and reset the cursor;
 *  AC2 — Older / Newest walk the pages (10 by default) without duplicates, also after a new request arrives;
 *  AC3 — an approver's person filter can't show anyone outside the queue.
 */
const UNPAID = "10000000-0000-4000-8000-000000000003";
const MIA_ONLY = "00000000-0000-4000-8000-000000000104"; // Sam: not in Ben's queue

/** `count` one-day pending requests for Ana, newest submitted last. */
async function manyRequests(
  context: BrowserContext,
  request: APIRequestContext,
  count: number,
  startOffset = 120,
) {
  await signInAs(context, "employee", USERS.ana);
  let made = 0;
  for (let offset = startOffset; made < count && offset < startOffset + count * 3; offset++) {
    const day = daysFromToday(offset);
    if ([0, 6].includes(new Date(`${day}T00:00:00Z`).getUTCDay())) continue;
    // TASK-041: submitting is limited to 10 per person per 10 minutes — clear the limiter (only)
    // every few requests so seeding many is not mistaken for abuse.
    if (made % 8 === 0) {
      await request.post("/api/test/reset?scope=limits", {
        headers: { "x-e2e-reset-token": process.env.E2E_RESET_TOKEN ?? "" },
      });
    }
    const res = await request.post("/api/leave-requests", {
      data: { leaveTypeId: UNPAID, startDate: day, endDate: day, reason: "paging" },
    });
    if (res.status() === 201) made++;
  }
  expect(made).toBe(count);
}

/** The cards of a list (phone layout; the landscape width is below md too). */
const cardsOf = (page: Page, list: string) =>
  page.getByRole("list", { name: list }).locator("> li");

test("My requests: filters combine, live in the URL, and survive reload and Back", async ({
  context,
  page,
}) => {
  await signInAs(context, "employee", USERS.ana);
  await page.goto("/requests");
  const form = page.getByRole("form", { name: "Filter my requests" });
  await form.getByLabel("Status").selectOption("approved");
  await form.getByLabel("Leave type").selectOption({ label: "Vacation" });
  await form.getByLabel("Leave from").fill("2026-08-01");
  await form.getByLabel("Leave to").fill("2026-08-31");
  await expect(page).toHaveURL(/status=approved&type=[0-9a-f-]+&from=2026-08-01&to=2026-08-31$/);
  await expect(page.getByRole("list", { name: "My leave requests" }).locator("> li")).toHaveCount(
    1,
  );

  await page.reload();
  await expect(form.getByLabel("Status")).toHaveValue("approved");
  await expect(form.getByLabel("Leave to")).toHaveValue("2026-08-31");

  await form.getByRole("link", { name: "Clear filters" }).click();
  await expect(page).toHaveURL(/\/requests$/);
  await expect(form.getByLabel("Status")).toHaveValue("");
  await page.goBack();
  await expect(form.getByLabel("Status")).toHaveValue("approved");

  await form.getByLabel("Leave from").fill("2031-01-01");
  await form.getByLabel("Leave to").fill("");
  await expect(page.getByRole("heading", { name: "No matches for these filters" })).toBeVisible();

  await page.goto("/requests?from=2027-02-01&to=2027-01-01");
  await expect(page.getByText("Check the dates")).toBeVisible();
});

test("numbered pages: size applied on choice, Go to page, sorting; a new request doesn't shift pages", async ({
  context,
  page,
}) => {
  test.setTimeout(90_000);
  await manyRequests(context, page.request, 25);
  await page.goto(`/requests?type=${UNPAID}`);
  const cards = cardsOf(page, "My leave requests");
  const pager = page.getByRole("navigation", { name: "My requests pages" });
  await expect(cards).toHaveCount(10); // the default; waits for the streamed page
  await expect(page.getByText("Page 1 of 3 · 25 records")).toBeVisible();
  await pager.getByRole("link", { name: "Page 2" }).click();
  await expect(page).toHaveURL(/type=[0-9a-f-]+&anchor=[^&]+&page=2$/);
  await expect(pager.getByRole("link", { name: "Page 2" })).toHaveAttribute("aria-current", "page");
  const second = await cards.allInnerTexts();
  const secondUrl = page.url();

  await manyRequests(context, page.request, 1, 400); // arrives while the reader is on page 2
  await page.goto(secondUrl);
  await expect(page.getByText("newer records were added")).toBeVisible();
  await expect(cards).toHaveCount(10);
  expect(await cards.allInnerTexts()).toEqual(second);
  await page.getByRole("link", { name: "Show newest" }).click();
  await expect(page.getByText("Page 1 of 3 · 26 records")).toBeVisible();

  const go = page.getByRole("form", { name: "My requests: go to page" });
  await go.getByLabel("Go to page").fill("99");
  await go.getByRole("button", { name: "Go" }).click();
  await expect(page.getByText("That page doesn't exist")).toBeVisible();
  await expect(page.getByText("Page 3 of 3 · 26 records")).toBeVisible();

  await page.getByLabel("Records per page").click();
  await page.getByRole("option", { name: "5", exact: true }).click();
  await expect(page).toHaveURL(/per=5/);
  await expect(page).not.toHaveURL(/[?&]page=/);
  await expect(cards).toHaveCount(5);

  await page.getByLabel("Sort by").click();
  await page.getByRole("option", { name: "Dates" }).click();
  await expect(page).toHaveURL(/sort=start/);
  await expectNoHorizontalOverflow(page);

  // Filtering keeps the size and sorting, and starts again on page 1 with a new anchor.
  const form = page.getByRole("form", { name: "Filter my requests" });
  await form.getByLabel("Status").selectOption("pending");
  await expect(page).toHaveURL(/per=5&sort=start/);
  await expect(page).not.toHaveURL(/anchor=/);

  // The approver and HR get the same controls; /audit keeps each list's own view.
  await signInAs(context, "manager", USERS.ben);
  await page.goto("/approvals");
  await page
    .getByRole("navigation", { name: "Pending leave requests pages" })
    .getByRole("link", { name: "Next" })
    .click();
  await expect(page).toHaveURL(/\/approvals\?anchor=[^&]+&page=2$/);
  await signInAs(context, "hr_admin", USERS.carla);
  await page.goto("/audit?action=submitted&per=5");
  await page
    .getByRole("navigation", { name: "Event log pages" })
    .getByRole("link", { name: "Page 2" })
    .click();
  await expect(page).toHaveURL(/action=submitted&per=5&anchor=[^&]+&page=2$/);
});

test("TASK-083: the audit filters apply as you choose; Clear filters resets them", async ({
  context,
  page,
}) => {
  await signInAs(context, "hr_admin", USERS.carla);
  await page.goto("/audit");
  const form = page.getByRole("form", { name: "Filter audit report", exact: true });
  await expect(form.getByRole("button", { name: "Apply filters" })).toHaveCount(0);

  await form.getByLabel("Action").selectOption("submitted"); // no button to press
  await expect(page).toHaveURL(/action=submitted/);
  await form.getByLabel("From").fill("2026-01-01");
  await expect(page).toHaveURL(/action=submitted.*from=2026-01-01/);
  await expect(form.getByLabel("Action")).toHaveValue("submitted");

  await page.reload(); // the URL is the state
  await expect(form.getByLabel("From")).toHaveValue("2026-01-01");

  await form.getByRole("link", { name: "Clear filters" }).click();
  await expect(page).toHaveURL(/\/audit$/);
  await expect(form.getByLabel("Action")).toHaveValue("");
  await expect(form.getByLabel("From")).toHaveValue("");

  // Filters survive a tab change, and the tab survives a refresh.
  await form.getByLabel("Action").selectOption("approved");
  await expect(page).toHaveURL(/action=approved/);
  await page.getByRole("tab", { name: "Resolution events" }).click();
  await expect(page).toHaveURL(/tab=resolutions/);
  await expect(page).toHaveURL(/action=approved/);
  await page.reload();
  await expect(page.getByRole("tab", { name: "Resolution events" })).toHaveAttribute(
    "aria-selected",
    "true",
  );
});

test("the approvals person filter offers only the queue and can't reach outside it", async ({
  context,
  page,
}) => {
  await signInAs(context, "manager", USERS.ben);
  await page.goto("/approvals");
  const person = page.getByLabel("Person", { exact: true });
  await expect(person.locator("option", { hasText: "Ana Reyes" })).toHaveCount(1);
  await expect(person.locator("option", { hasText: "Sam" })).toHaveCount(0);

  await person.selectOption({ label: "Ana Reyes" });
  const queue = page.getByRole("list", { name: "Pending requests awaiting you" });
  await expect(queue).toContainText("Ana Reyes");
  await expect(queue).not.toContainText("Jordan Lee");

  await page.goto(`/approvals?person=${MIA_ONLY}`);
  await expect(page.getByRole("heading", { name: "No matches for these filters" })).toBeVisible();
  await expect(page.locator("main")).not.toContainText("Sam ");
});

test("no overflow (filters also at 200% text), 44px targets, keyboard and axe on all three pages", async ({
  context,
  page,
}) => {
  const pages = [
    ["manager", USERS.ben, "/requests", "Filter my requests"],
    ["manager", USERS.ben, "/approvals", "Filter pending leave requests"],
    ["hr_admin", USERS.carla, "/audit", "Filter audit report"],
  ] as const;
  for (const [role, user, path, name] of pages) {
    await signInAs(context, role, user);
    await page.goto(path);
    const form = page.getByRole("form", { name, exact: true });
    await expect(form).toBeVisible();
    await expectNoHorizontalOverflow(page);
    await expectTapTargets(page, 'form[aria-label], nav[aria-label$="pages"]');
    for (const theme of ["light", "dark"] as const) {
      await page.emulateMedia({ colorScheme: theme });
      await page.reload(); // measure the theme itself, not a colour transition half-way
      await expect(form).toBeVisible();
      expect(await seriousA11yViolations(page), `${path} ${theme}`).toEqual([]);
    }
    await page.emulateMedia({ colorScheme: "light" });
    // TASK-083: the filters apply as you choose — no Apply button; Clear stays.
    const apply = form.getByRole("link", { name: "Clear filters" });
    await tabUntil(page, apply);
    await expectVisibleFocus(apply);
    // 200% text: what TASK-050 adds must stay inside the viewport. The whole page is not asserted:
    // the Pending badge (/requests), the Approve / Reject row (/approvals) and /audit (B33)
    // already overflowed before these controls existed.
    await enlargeText(page);
    const outside = await page.evaluate(() => {
      const vw = document.documentElement.clientWidth;
      return [...document.querySelectorAll('main form[aria-label] *, nav[aria-label$="pages"] *')]
        .filter((el) => el.getBoundingClientRect().right > vw + 1 && !el.closest("option"))
        .map((el) => `${el.tagName} ${(el.textContent ?? "").trim().slice(0, 30)}`);
    });
    expect(outside, `${path} controls at 200% text`).toEqual([]);
  }
});
