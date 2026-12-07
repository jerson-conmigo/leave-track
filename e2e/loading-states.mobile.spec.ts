import type { Page } from "@playwright/test";
import { expect, signInAs, test, USERS, type Role } from "./helpers";

/**
 * TASK-069 — each signed-in page shows a loading layout that matches its content: it announces
 * "Loading…" once, and when the real content replaces it the page barely moves (layout shift
 * under 0.1). Client-side navigations fetch the page data as an `_rsc` request; delaying it
 * (never the prefetches) keeps the skeleton on screen long enough to look at and measure.
 */
const DELAY_MS = 1500;
const MAX_SHIFT = 0.1;

const COMMON = ["/dashboard", "/analytics", "/calendar", "/notifications", "/profile"];
const PAGES: [Role, string, string[]][] = [
  ["employee", USERS.ana, [...COMMON, "/requests", "/requests/new", "/balance", "/work-requests"]],
  ["manager", USERS.ben, [...COMMON, "/approvals", "/requests"]],
  [
    "hr_admin",
    USERS.carla,
    [
      ...COMMON,
      "/audit",
      "/policies",
      "/holidays",
      "/users",
      "/payroll",
      "/settings",
      "/resolutions",
    ],
  ],
];

async function slowPageData(page: Page) {
  await page.route(
    (url) => url.searchParams.has("_rsc"),
    async (route) => {
      if (route.request().headers()["next-router-prefetch"]) return route.continue();
      await new Promise((r) => setTimeout(r, DELAY_MS));
      return route.continue();
    },
  );
}

async function watchLayoutShift(page: Page) {
  await page.evaluate(() => {
    const w = window as unknown as { __cls: number };
    w.__cls = 0;
    new PerformanceObserver((list) => {
      for (const e of list.getEntries() as unknown as { value: number; hadRecentInput: boolean }[])
        if (!e.hadRecentInput) w.__cls += e.value;
    }).observe({ type: "layout-shift", buffered: false });
  });
}
const resetShift = (page: Page) =>
  page.evaluate(() => ((window as unknown as { __cls: number }).__cls = 0));
const shift = (page: Page) => page.evaluate(() => (window as unknown as { __cls: number }).__cls);

async function openPageSoftly(page: Page, path: string) {
  const start = path === "/notifications" ? "/profile" : "/notifications";
  await page.goto(start);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await slowPageData(page);
  await watchLayoutShift(page);
  let link;
  if (path === "/notifications") {
    link = page.locator('header a[href="/notifications"]');
  } else if (path === "/profile") {
    // The user menu: the trigger is the button that holds the person's role.
    await page
      .locator("header")
      .getByRole("button", { name: /Ana|Ben|Carla/ })
      .click();
    link = page.getByRole("menuitem", { name: "Profile" });
  } else {
    if ((page.viewportSize()?.width ?? 0) < 768)
      await page.getByRole("button", { name: "Open navigation menu" }).click();
    link = page.getByRole("navigation", { name: "Main" }).locator(`a[href="${path}"]`);
  }
  await expect(link).toBeVisible();
  await page.waitForTimeout(600); // let the router prefetch the page's loading layout
  await link.click();
}

// Phone (the project's own viewport) and a 1280 px desktop, each in the light and the dark theme.
const VIEWPORTS = [
  { name: "phone", viewport: null, scheme: "light" },
  { name: "desktop light", viewport: { width: 1280, height: 800 }, scheme: "light" },
  { name: "desktop dark", viewport: { width: 1280, height: 800 }, scheme: "dark" },
] as const;

for (const v of VIEWPORTS) {
  test.describe(v.name, () => {
    if (v.viewport) test.use({ viewport: v.viewport });
    test.use({ colorScheme: v.scheme });

    for (const [role, id, paths] of PAGES) {
      for (const path of paths) {
        test(`${role} ${path}: loading layout announces once and the swap barely moves`, async ({
          context,
          page,
        }) => {
          await signInAs(context, role, id);
          await openPageSoftly(page, path);

          // The skeleton is up: ONE announcement, ONE busy region.
          await expect(page.getByText("Loading…", { exact: true })).toHaveCount(1);
          await expect(page.locator('[aria-busy="true"]')).toHaveCount(1);
          // ...and it is THIS page's layout, not a parent's (/requests/new sits inside /requests).
          await expect(page.locator("[data-loading]")).toHaveAttribute(
            "data-loading",
            path.slice(1).replace("/", "-"),
          );
          await page.waitForTimeout(150); // let the skeleton settle before measuring the swap
          await resetShift(page);

          // The content arrives: the skeleton goes and the page shows its heading.
          await expect(page.getByText("Loading…", { exact: true })).toHaveCount(0, {
            timeout: DELAY_MS + 8000,
          });
          await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
          await page.waitForTimeout(400);
          expect(await shift(page), `layout shift on ${path}`).toBeLessThan(MAX_SHIFT);
        });
      }
    }
  });
}

test("reduced motion: the skeleton does not animate; otherwise it pulses", async ({
  context,
  page,
}) => {
  await signInAs(context, "employee", USERS.ana);
  const duration = () =>
    page.evaluate(
      () => getComputedStyle(document.querySelector('[data-slot="skeleton"]')!).animationDuration,
    );
  await openPageSoftly(page, "/balance");
  await expect(page.locator('[data-slot="skeleton"]').first()).toBeVisible();
  expect(parseFloat(await duration())).toBeLessThan(0.001); // reduce is the suite default

  await page.emulateMedia({ reducedMotion: "no-preference" });
  expect(parseFloat(await duration())).toBeGreaterThan(0.5);
});
