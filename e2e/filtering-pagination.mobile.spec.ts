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
const MAYA = "00000000-0000-4000-8000-000000000012"; // Sam's manager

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
  await form.getByRole("button", { name: "Apply filters" }).click();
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
  await form.getByRole("button", { name: "Apply filters" }).click();
  await expect(page.getByRole("heading", { name: "No matches for these filters" })).toBeVisible();

  await page.goto("/requests?from=2027-02-01&to=2027-01-01");
  await expect(page.getByText("Check the dates")).toBeVisible();
});

test("records per page: default 10, a dropdown, Older / Newest; a new request doesn't shift older pages", async ({
  context,
  page,
}) => {
  test.setTimeout(90_000);
  await manyRequests(context, page.request, 55);
  await page.goto(`/requests?type=${UNPAID}`);
  const cards = cardsOf(page, "My leave requests");
  const size = page.getByRole("form", { name: "My requests page size" });
  await expect(cards).toHaveCount(10); // the default; waits for the streamed page
  await expect(size.getByLabel("Records per page")).toHaveValue("10");
  for (const per of ["5", "100", "20"]) {
    await size.getByLabel("Records per page").selectOption(per);
    await size.getByRole("button", { name: "Show" }).click();
    await expect(page).toHaveURL(new RegExp(`type=${UNPAID}&per=${per}$`));
    await expect(cards).toHaveCount(per === "100" ? 55 : Number(per));
  }
  const first = await cards.allInnerTexts();
  const pager = page.getByRole("navigation", { name: "My requests pages" });
  await expect(pager.getByRole("link", { name: "Newest" })).toHaveCount(0);
  await pager.getByRole("link", { name: "Older" }).click();
  await expect(page).toHaveURL(/type=[0-9a-f-]+&per=20&cursor=/);
  await expect(pager.getByRole("link", { name: "Newest" })).toBeVisible();
  await expect(cards).toHaveCount(20);
  const second = await cards.allInnerTexts();
  expect(second.filter((c) => first.includes(c))).toEqual([]);
  const olderUrl = page.url();

  await manyRequests(context, page.request, 1, 400); // arrives while the reader is on page 2
  await page.goto(olderUrl);
  await expect(cards).toHaveCount(second.length);
  expect(await cards.allInnerTexts()).toEqual(second);

  // Applying other filters drops the cursor.
  const form = page.getByRole("form", { name: "Filter my requests" });
  await form.getByLabel("Status").selectOption("pending");
  await form.getByRole("button", { name: "Apply filters" }).click();
  await expect(page).not.toHaveURL(/cursor=/);
  await expect(page).toHaveURL(/per=20/); // the chosen size survives filtering

  // Choosing another size from page 2 goes back to the newest page.
  await page.goto(olderUrl);
  await size.getByLabel("Records per page").selectOption("5");
  await size.getByRole("button", { name: "Show" }).click();
  await expect(page).not.toHaveURL(/cursor=/);
  await expect(cards).toHaveCount(5);

  // A cursor from other filters, or nonsense, gives the newest page and says so.
  for (const url of [`${olderUrl}&status=pending`, "/requests?cursor=nonsense"]) {
    await page.goto(url);
    await expect(page.getByText("That page link is no longer valid")).toBeVisible();
    await expect(pager.getByRole("link", { name: "Newest" })).toHaveCount(0);
  }

  // Approvals pages the same rows for the approver; the audit log pages them for HR.
  await signInAs(context, "manager", USERS.ben);
  await page.goto("/approvals");
  const queuePager = page.getByRole("navigation", { name: "Pending leave request pages" });
  await queuePager.getByRole("link", { name: "Older" }).click();
  await expect(queuePager.getByRole("link", { name: "Newest" })).toBeVisible();
  await expect(page).toHaveURL(/\/approvals\?cursor=/);

  await signInAs(context, "hr_admin", USERS.carla);
  await page.goto("/audit?action=submitted");
  const log = page.getByRole("navigation", { name: "Event log pages" });
  await log.getByRole("link", { name: "Older" }).click();
  await expect(page).toHaveURL(/action=submitted&cursor=/);
  await expect(log.getByRole("link", { name: "Newest" })).toBeVisible();

  // The two audit lists keep their own size. The seed has no resolution events, so make one:
  // approve Sam's Ski week (overdraws Vacation) and propose a resolution.
  await signInAs(context, "manager", MAYA);
  expect(
    (
      await page.request.post("/api/leave-requests/20000000-0000-4000-8000-000000000007/decision", {
        data: { decision: "approve" },
      })
    ).status(),
  ).toBe(200);
  await signInAs(context, "hr_admin", USERS.carla);
  const now = new Date();
  const proposed = await page.request.post("/api/resolutions", {
    data: {
      userId: MIA_ONLY,
      leaveTypeId: "10000000-0000-4000-8000-000000000001",
      unpaidDays: 0.25,
      recoveryDays: 1,
      recoveryStartPeriod: new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 1))
        .toISOString()
        .slice(0, 10),
      recoveryMonths: 1,
    },
  });
  expect(proposed.status()).toBe(201);
  await page.goto("/audit?rper=5");
  const events = page.getByRole("form", { name: "Event log page size" });
  await events.getByLabel("Records per page").selectOption("20");
  await events.getByRole("button", { name: "Show" }).click();
  await expect(page).toHaveURL(/\/audit\?rper=5&per=20$/);
  await expect(
    page.getByRole("form", { name: "Resolution events page size" }).getByLabel("Records per page"),
  ).toHaveValue("5");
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
  await page.getByRole("button", { name: "Apply filters" }).click();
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
    const apply = form.getByRole("button", { name: "Apply filters" });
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
