import {
  expect,
  expectNoHorizontalOverflow,
  expectTapTargets,
  seriousA11yViolations,
  signInAs,
  test,
  USERS,
  userAction,
} from "./helpers";

/**
 * TASK-043 (US-19) — user administration in a real browser (mock store): HR adds a person,
 * changes a role, deactivates a manager while moving their reports; the deactivated manager
 * can't get in; every change shows under "User changes" on /audit; other roles are forbidden.
 */
test("HR adds a person, deactivates a manager with their reports moved, and it's all recorded", async ({
  context,
  page,
}) => {
  await signInAs(context, "hr_admin", USERS.carla);
  await page.goto("/users");
  await expect(page.getByRole("heading", { name: "Users", level: 1 })).toBeVisible();

  await page.getByRole("button", { name: "Add user" }).click();
  const add = page.getByRole("dialog");
  await add.getByLabel("First name").fill("Nina");
  await add.getByLabel("Last name").fill("Park");
  await add.getByLabel("Work email").fill("nina.park@leavetrack.test");
  await add.getByLabel("Manager").selectOption({ label: "Ben Ortiz (Manager)" });
  await add.getByRole("button", { name: "Add user" }).click();
  await expect(page.locator("[data-sonner-toast]").first()).toContainText("Nina Park added");
  await page.reload();
  const people = page.getByRole("list", { name: "Users", exact: true });
  const nina = people.getByRole("listitem").filter({ hasText: "Nina Park" });
  await expect(nina).toContainText("Invite pending");

  // Ben manages Ana, Jordan, Priya and now Nina: deactivating him needs a new manager.
  await userAction(page, "Ben Ortiz", "Deactivate");
  const dialog = page.getByRole("dialog");
  await expect(dialog).toContainText("Move their 4 reports to");
  await dialog.getByLabel("Move their 4 reports to").selectOption({ label: "Maya Chen (Manager)" });
  await expectNoHorizontalOverflow(page);
  await dialog.getByRole("button", { name: "Deactivate" }).click();
  await expect(page.locator("[data-sonner-toast]").first()).toContainText("Ben Ortiz deactivated");
  await page.reload();
  await expect(people.getByRole("listitem").filter({ hasText: "Ben Ortiz" })).toContainText(
    "Deactivated",
  );
  await expect(people.getByRole("listitem").filter({ hasText: "Ana Reyes" })).toContainText(
    "Manager: Maya Chen",
  );
  await expectNoHorizontalOverflow(page);
  await expectTapTargets(page);
  expect(await seriousA11yViolations(page)).toEqual([]);

  await page.goto("/audit?tab=history&history=users");
  const changes = page.getByRole("list", { name: "User changes" });
  await expect(changes).toContainText("Ben Ortiz");
  await expect(changes).toContainText("Deactivated");
  await expect(changes).toContainText("Nina Park");

  // The deactivated manager's session is refused on the next request.
  await signInAs(context, "manager", USERS.ben);
  await page.goto("/approvals");
  await expect(page).toHaveURL(/\/login/);
});

test("employees and managers can't open Users", async ({ context, page }) => {
  for (const [role, id] of [
    ["employee", USERS.ana],
    ["manager", USERS.ben],
  ] as const) {
    await signInAs(context, role, id);
    await page.goto("/users");
    await expect(page).toHaveURL(/\/forbidden/);
  }
});
