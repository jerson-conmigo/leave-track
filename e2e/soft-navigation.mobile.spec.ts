import type { Page } from "@playwright/test";
import {
  enlargeText,
  expect,
  expectTapTargets,
  seriousA11yViolations,
  signInAs,
  test,
  USERS,
} from "./helpers";

/**
 * TASK-070 — filters, page size and the person picker update the page WITHOUT reloading it: same
 * addresses, Back works, the old content stays while loading, focus stays, and the keyboard never
 * navigates before a choice is committed.
 */
const stamp = (page: Page) => page.evaluate(() => Object.assign(window, { __stayed: true }));
const stayed = (page: Page) => page.evaluate(() => "__stayed" in window);
const form = (page: Page, name: string) => page.getByRole("form", { name, exact: true });

test("filters: no reload, the same address, Back restores page and fields, focus stays", async ({
  context,
  page,
}) => {
  await signInAs(context, "employee", USERS.ana);
  await page.goto("/requests");
  const filters = form(page, "Filter my requests");
  const status = filters.getByLabel("Status");
  const apply = filters.getByRole("button", { name: "Apply filters" });
  await expect(apply).toBeEnabled();
  await stamp(page);
  await status.selectOption("approved");
  await apply.focus();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/requests\?status=approved&type=&from=&to=$/);
  await expect(apply).toBeFocused();
  await expect(status).toHaveValue("approved");

  await filters.getByRole("link", { name: "Clear filters" }).click();
  await expect(page).toHaveURL(/\/requests$/);
  await expect(status).toHaveValue("");
  await page.goBack();
  await expect(status).toHaveValue("approved");
  await page.goForward();
  await expect(status).toHaveValue("");
  expect(await stayed(page), "the document was never reloaded").toBe(true);
});

test("while it loads: the old rows stay, a spinner shows, no loading screen", async ({
  context,
  page,
}) => {
  await signInAs(context, "employee", USERS.ana);
  await page.goto("/requests");
  const rows = page.getByRole("list", { name: "My leave requests" }).locator("> li");
  const filters = form(page, "Filter my requests");
  await expect(rows.first()).toBeVisible();
  const before = await rows.count();
  let release!: () => void;
  const hold = new Promise<void>((resolve) => (release = resolve));
  await page.route(/\/requests\?/, async (route) => {
    await hold;
    await route.continue();
  });
  await filters.getByLabel("Status").selectOption("approved");
  await filters.getByRole("button", { name: "Apply filters" }).click();
  await expect(filters.getByText("Updating results")).toBeAttached();
  await expect(filters.locator("button[type=submit] svg.animate-spin")).toBeVisible();
  await expect(filters.locator("button[type=submit] svg")).toHaveCount(1); // replaces the icon
  await page.waitForTimeout(600);
  await expect(rows).toHaveCount(before);
  await expect(page.getByText("Loading…")).toHaveCount(0);
  release();
  await expect(page).toHaveURL(/status=approved/);
  await expect(filters.getByText("Updating results")).toHaveCount(0);
});

test("page size: no reload", async ({ context, page }) => {
  await signInAs(context, "employee", USERS.ana);
  await page.goto("/requests");
  const size = form(page, "My requests page size");
  await expect(size.getByRole("button", { name: "Show" })).toBeEnabled();
  await stamp(page);
  await size.getByLabel("Records per page").selectOption("5");
  await size.getByRole("button", { name: "Show" }).click();
  await expect(page).toHaveURL(/\/requests\?per=5$/);
  expect(await stayed(page)).toBe(true);
});

test("person: applies on a committed choice only, without a reload or a Show button", async ({
  context,
  page,
}) => {
  await signInAs(context, "manager", USERS.ben);
  await page.goto("/calendar");
  const picker = page.getByLabel("Person", { exact: true });
  await expect(picker).toBeEnabled();
  await expect(page.getByRole("button", { name: "Show" })).toHaveCount(0);
  await stamp(page);
  const start = page.url();

  // Typing on the closed control, then arrowing in the open list: nothing happens yet.
  await picker.focus();
  await page.keyboard.type("jor");
  await page.waitForTimeout(500);
  expect(page.url()).toBe(start);
  await expect(picker).toContainText("Everyone");
  await page.keyboard.press("Enter"); // opens
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("ArrowDown");
  await page.waitForTimeout(500);
  expect(page.url()).toBe(start);
  await page.keyboard.press("Escape");
  await expect(picker).toContainText("Everyone");

  await picker.click();
  await page.getByRole("option", { name: "Jordan Lee" }).click();
  await expect(page).toHaveURL(new RegExp(`view=team&month=\\d{4}-\\d{2}&person=${USERS.jordan}$`));
  await expect(picker).toContainText("Jordan Lee");
  await page.goBack();
  await expect(picker).toContainText("Everyone");
  await page.goForward();
  await expect(picker).toContainText("Jordan Lee");
  expect(await stayed(page)).toBe(true);
});

test("the controls: 44px, 200% text, light and dark", async ({ context, page }) => {
  await signInAs(context, "manager", USERS.ben);
  await page.goto("/calendar");
  await expect(page.getByLabel("Person", { exact: true })).toBeEnabled();
  await expectTapTargets(page, "main form");
  for (const theme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme: theme });
    await page.reload();
    expect(await seriousA11yViolations(page), theme).toEqual([]);
  }
  await enlargeText(page);
  const outside = await page.evaluate(() =>
    [...document.querySelectorAll("main form *")]
      .filter((el) => el.getBoundingClientRect().right > document.documentElement.clientWidth + 1)
      .map((el) => el.tagName),
  );
  expect(outside).toEqual([]);
});

test("the fields always show what the address says: Back, Clear and ignored values", async ({
  context,
  page,
}) => {
  await signInAs(context, "employee", USERS.ana);
  await page.goto("/requests");
  const filters = form(page, "Filter my requests");
  const status = filters.getByLabel("Status");
  const from = filters.getByLabel("Leave from");
  const size = form(page, "My requests page size");

  // An edit that was never applied doesn't survive Back (same filters, different address).
  await size.getByLabel("Records per page").selectOption("5");
  await size.getByRole("button", { name: "Show" }).click();
  await expect(page).toHaveURL(/per=5$/);
  await status.selectOption("rejected");
  await page.goBack();
  await expect(page).toHaveURL(/\/requests$/);
  await expect(status).toHaveValue("");

  // "Clear filters" clears unapplied edits even when nothing was applied.
  await status.selectOption("rejected");
  await from.fill("2026-01-01");
  await filters.getByRole("link", { name: "Clear filters" }).click();
  await expect(status).toHaveValue("");
  await expect(from).toHaveValue("");

  // A value the server ignores is not left in the box.
  await from.fill("20271-01-01");
  await filters.getByRole("button", { name: "Apply filters" }).click();
  await expect(page).toHaveURL(/from=20271-01-01/);
  await expect(from).toHaveValue("");
});

test("the person picker shows the name before the page is ready", async ({ context, page }) => {
  await signInAs(context, "manager", USERS.ben);
  let release!: () => void;
  const hold = new Promise<void>((resolve) => (release = resolve));
  await page.route("**/_next/static/**/*.js", async (route) => {
    await hold;
    await route.continue();
  });
  await page.goto(`/calendar?person=${USERS.jordan}`, { waitUntil: "commit" });
  await expect(page.getByLabel("Person", { exact: true })).toContainText("Jordan Lee");
  release();
  await expect(page.getByLabel("Person", { exact: true })).toBeEnabled();
});
