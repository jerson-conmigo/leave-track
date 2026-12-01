import {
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
 * TASK-016 AC2 / US-06 AC2 — the balance page renders correctly on a mobile
 * browser, without a desktop-only layout (375 / 320 / landscape projects).
 */
test.describe("balance page on mobile", () => {
  test.beforeEach(async ({ context, page }) => {
    await signInAs(context, "employee", USERS.ana);
    await page.goto("/balance");
    await expect(page.getByRole("heading", { name: "Your leave balance" })).toBeVisible();
  });

  const cards = (p: import("@playwright/test").Page) => p.locator('main [data-slot="card"]');

  test("no horizontal overflow, including at 200% text", async ({ page }) => {
    await expectNoHorizontalOverflow(page);
    await enlargeText(page);
    await expectNoHorizontalOverflow(page);
  });

  test("mobile layout: sidebar hidden, menu button shown, no tables", async ({ page }) => {
    const vw = page.viewportSize()!.width;
    test.skip(vw >= 1024, "desktop-width project");
    await expect(page.locator("aside")).toBeHidden();
    await expect(page.getByRole("button", { name: "Open navigation menu" })).toBeVisible();
    await expect(page.locator("main table")).toHaveCount(0);
  });

  test("cards stack in a single column below the sm breakpoint", async ({ page }) => {
    const vw = page.viewportSize()!.width;
    test.skip(vw >= 640, "two-column grid is intended from sm (640px) up");
    const boxes = await cards(page).evaluateAll((els) =>
      els.map((el) => {
        const b = el.getBoundingClientRect();
        return { x: Math.round(b.left), w: Math.round(b.width) };
      }),
    );
    expect(boxes).toHaveLength(4); // Vacation, Sick, Unpaid, CTO (TASK-038 B)
    const content = await page.locator("main").evaluate((m) => {
      const cs = getComputedStyle(m);
      return m.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    });
    for (const b of boxes) {
      expect(b.x).toBe(boxes[0]!.x);
      expect(Math.abs(b.w - content)).toBeLessThanOrEqual(2);
    }
  });

  test("each card shows its figures at mobile size; confirmed and pending stay separate", async ({
    page,
  }) => {
    await expect(
      page.getByText(/Monthly leave last added on/).first() /* header + each card (TASK-062) */,
    ).toBeVisible();
    const vacation = cards(page).filter({ hasText: "Vacation" });
    await expect(vacation).toContainText("days available");
    await expect(vacation).toContainText("Balance");
    await expect(vacation).toContainText("Waiting for approval");
    const unpaid = cards(page).filter({ hasText: "Unpaid" });
    await expect(unpaid).toContainText("Not tracked");
  });

  test("tap targets are ≥44px and inside the viewport", async ({ page }) => {
    await expectTapTargets(page);
  });

  test("keyboard: menu button focus ring, sheet traps focus, Escape returns focus", async ({
    page,
  }) => {
    const vw = page.viewportSize()!.width;
    test.skip(vw >= 1024, "sheet nav is mobile-only");
    const menu = page.getByRole("button", { name: "Open navigation menu" });
    await tabUntil(page, menu);
    await expectVisibleFocus(menu);

    await page.keyboard.press("Enter");
    const sheet = page.getByRole("dialog");
    await expect(sheet).toBeVisible();
    await expect.poll(() => sheet.evaluate((d) => d.contains(document.activeElement))).toBe(true);
    for (let i = 0; i < 12; i++) {
      await page.keyboard.press("Tab");
      expect(
        await sheet.evaluate((d) => d.contains(document.activeElement)),
        "focus escaped the sheet",
      ).toBe(true);
    }

    await page.keyboard.press("Escape");
    await expect(sheet).toBeHidden();
    await expect(menu).toBeFocused();
  });

  test("no serious/critical accessibility violations", async ({ page }) => {
    expect(await seriousA11yViolations(page)).toEqual([]);
  });
});

/**
 * TASK-036 AC3 — every new resolution state at 375 / 320 / landscape: the deficit note and
 * banner, the open proposal with its countdown, and the accepted recovery schedule (also at
 * 200% text). Driven through the real API (approve → propose → accept).
 */
test("resolution states: no overflow, 44px targets, no serious axe (TASK-036)", async ({
  context,
  page,
}) => {
  const SAM = "00000000-0000-4000-8000-000000000104";
  const check = async (path: string) => {
    await page.goto(path);
    await expectNoHorizontalOverflow(page);
    await expectTapTargets(page);
    expect(await seriousA11yViolations(page), path).toEqual([]);
  };
  await signInAs(context, "manager", "00000000-0000-4000-8000-000000000012"); // Maya
  const approve = await page.request.post(
    "/api/leave-requests/20000000-0000-4000-8000-000000000007/decision",
    { data: { decision: "approve" } },
  );
  expect(approve.status()).toBe(200);

  await signInAs(context, "employee", SAM);
  for (const path of ["/dashboard", "/balance", "/requests"]) await check(path);

  await signInAs(context, "hr_admin", USERS.carla);
  const d = new Date();
  const res = await page.request.post("/api/resolutions", {
    data: {
      userId: SAM,
      leaveTypeId: "10000000-0000-4000-8000-000000000001",
      unpaidDays: 0.25,
      recoveryDays: 1,
      recoveryStartPeriod: new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 1))
        .toISOString()
        .slice(0, 10),
      recoveryMonths: 1,
    },
  });
  expect(res.status()).toBe(201);
  const { data } = (await res.json()) as { data: { resolution: { id: string } } };

  await signInAs(context, "employee", SAM);
  for (const path of ["/dashboard", "/balance"]) await check(path);
  const accept = await page.request.post(`/api/resolutions/${data.resolution.id}/accept`);
  expect(accept.status()).toBe(200);
  await check("/balance");
  await expect(page.getByRole("list", { name: "Recovery schedule" })).toBeVisible();
  await enlargeText(page);
  await expectNoHorizontalOverflow(page);

  await signInAs(context, "hr_admin", USERS.carla);
  await check("/audit");
});
