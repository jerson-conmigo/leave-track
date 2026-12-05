import type { Locator, Page } from "@playwright/test";
import { expect, signInAs, test, USERS } from "./helpers";

/**
 * TASK-076 — a form shown before its scripts have run must not accept anything: what was typed
 * there was erased (leave request), or stayed on screen while the app held something else (work
 * request, settings), and an early Submit put the leave reason in the web address. The scripts are
 * held back here, so "before ready" is certain, not a race.
 */
async function holdScripts(page: Page) {
  let release!: () => void;
  const hold = new Promise<void>((resolve) => (release = resolve));
  await page.route("**/_next/static/**/*.js", async (route) => {
    await hold;
    await route.continue();
  });
  return release;
}

async function expectLockedThenReady(page: Page, path: string, controls: () => Locator[]) {
  const navigations: string[] = [];
  page.on("request", (r) => {
    if (r.isNavigationRequest())
      navigations.push(new URL(r.url()).pathname + new URL(r.url()).search);
  });
  const release = await holdScripts(page);
  await page.goto(path, { waitUntil: "commit" });
  const all = controls();
  await expect(all[0]!).toBeVisible();
  for (const control of all) await expect(control).toBeDisabled();
  await expect(page.getByText("Getting the form ready").first()).toBeAttached();
  // A click that reaches a button anyway sends nothing.
  await all.at(-1)!.evaluate((b) => (b as HTMLButtonElement).click());
  await page.waitForTimeout(500);
  expect(navigations).toEqual([path]);
  release();
  for (const control of all) await expect(control).toBeEnabled();
  await expect(page.getByText("Getting the form ready")).toHaveCount(0);
}

test("leave request: locked until ready, then keeps what is typed", async ({ context, page }) => {
  await signInAs(context, "employee", USERS.ana);
  const start = page.locator('input[name="startDate"]');
  const reason = page.getByLabel("Reason");
  await expectLockedThenReady(page, "/requests/new", () => [
    start,
    page.locator('input[name="endDate"]'),
    reason,
    page.getByRole("button", { name: "Submit request" }),
  ]);
  await start.fill("2027-03-01");
  await page.locator('input[name="endDate"]').fill("2027-03-05");
  await reason.fill("Family trip");
  await expect(page.getByText("5 days requested (working days")).toBeVisible();
  await expect(start).toHaveValue("2027-03-01");
  await expect(reason).toHaveValue("Family trip");
});

test("weekend & holiday work: locked until ready, then the app holds what is typed", async ({
  context,
  page,
}) => {
  await signInAs(context, "employee", USERS.ana);
  const date = page.getByLabel("Date you worked");
  await expectLockedThenReady(page, "/work-requests", () => [
    date,
    page.getByLabel("Hours worked"),
    page.getByLabel("Why you worked"),
    page.locator("main form button[type=submit]"),
  ]);
  await date.fill("2027-03-06"); // a Saturday: the app classifies it, so it has the value
  await expect(page.locator("main form")).not.toContainText("filled in from the holiday calendar");
});

test("settings: locked until ready", async ({ context, page }) => {
  await signInAs(context, "hr_admin", USERS.carla);
  const form = () => page.locator("main form").filter({ hasText: "Longest leave request" });
  await expectLockedThenReady(page, "/settings", () => [
    form().locator("input"),
    form().locator("button[type=submit]"),
  ]);
});

/** What is locked must also LOOK locked, not only refuse input. */
const opacity = (locator: Locator) =>
  locator.evaluate((el) => {
    el.getAnimations().forEach((a) => a.finish());
    return Number(getComputedStyle(el).opacity);
  });

for (const [path, name, control] of [
  ["/requests/new", "a calendar day", "main [role=grid] button:not([data-hidden])"],
  ["/work-requests", "a compensation choice", "main form label:has(input[type=radio])"],
] as const) {
  test(`${name} looks locked until ready`, async ({ context, page }) => {
    await signInAs(context, "employee", USERS.ana);
    const release = await holdScripts(page);
    await page.goto(path, { waitUntil: "commit" });
    // The last one: a day late in the month is never disabled for being in the past.
    const item = page.locator(control).last();
    await expect(item).toBeVisible();
    expect(await opacity(item)).toBeLessThan(0.8);
    release();
    await expect(page.locator('fieldset[aria-busy="true"]')).toHaveCount(0);
    await expect.poll(() => opacity(item)).toBe(1);
  });
}

test("while locked, every calendar day fades the same amount — none twice", async ({
  context,
  page,
}) => {
  await signInAs(context, "employee", USERS.ana);
  const release = await holdScripts(page);
  await page.goto("/requests/new", { waitUntil: "commit" });
  const days = page.locator("main [role=grid] button");
  await expect(days.last()).toBeVisible();
  /** Each day's opacity as seen: its own multiplied by every ancestor's. */
  const seen = () =>
    days.evaluateAll((buttons) =>
      [
        ...new Set(
          buttons
            .filter((b) => b.getClientRects().length > 0)
            .map((b) => {
              b.getAnimations().forEach((a) => a.finish());
              let total = 1;
              for (let el: Element | null = b; el; el = el.parentElement) {
                total *= Number(getComputedStyle(el).opacity);
              }
              return Math.round(total * 100) / 100;
            }),
        ),
      ].sort(),
    );
  // Locked: days already unavailable (before today) and available ones look alike.
  expect(await seen()).toEqual([0.5]);
  release();
  await expect(page.locator('fieldset[aria-busy="true"]')).toHaveCount(0);
  // Ready: only the unavailable days stay faded.
  await expect.poll(seen).toContain(1);
  for (const value of await seen()) expect([0.5, 1]).toContain(value);
});

test("moving to a form inside the app shows it ready at once", async ({ context, page }) => {
  await signInAs(context, "employee", USERS.ana);
  await page.goto("/requests");
  await page.getByRole("link", { name: "New request" }).first().click();
  await expect(page.locator('input[name="startDate"]')).toBeEnabled();
});
