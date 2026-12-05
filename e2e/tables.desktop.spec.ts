import {
  expect,
  expectNoHorizontalOverflow,
  seriousA11yViolations,
  signInAs,
  test,
  USERS,
} from "./helpers";

/** TASK-073 — the desktop tables (the other specs run at phone sizes). */
test.use({ viewport: { width: 1280, height: 900 } });

test("HR sees sortable tables, searches users by name and switches history tabs", async ({
  context,
  page,
}) => {
  await signInAs(context, "hr_admin", USERS.carla);
  for (const [path, table] of [
    ["/users", "Users"],
    ["/holidays", "Holidays"],
    ["/policies", "Leave policies"],
  ] as const) {
    await page.goto(path);
    await expect(page.getByRole("table", { name: table })).toBeVisible();
    await expectNoHorizontalOverflow(page);
    expect(await seriousA11yViolations(page)).toEqual([]);
  }

  await page.goto("/users");
  await page.getByLabel("Name", { exact: true }).fill("rey");
  await page.getByRole("button", { name: "Apply filters" }).click();
  const users = page.getByRole("table", { name: "Users" });
  await expect(users.getByRole("row")).toHaveCount(2); // header + Ana Reyes
  await expect(users).toContainText("Ana Reyes");

  await page.goto("/audit");
  const tabs = page.getByRole("navigation", { name: "Change history" });
  for (const name of ["User changes", "Identity changes", "Settings changes"]) {
    await tabs.getByRole("link", { name }).click();
    await expect(tabs.getByRole("link", { name })).toHaveAttribute("aria-current", "page");
    await expect(page.getByRole("heading", { name, level: 2 })).toBeVisible();
    await expectNoHorizontalOverflow(page);
  }
  expect(await seriousA11yViolations(page)).toEqual([]);
});
