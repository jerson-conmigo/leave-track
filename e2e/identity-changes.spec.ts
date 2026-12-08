import path from "node:path";
import type { Page } from "@playwright/test";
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
 * TASK-045 (US-20) in a real browser (demo sign-in, mock store):
 *  B — a name change needs a reason and HR's approval (AC2/AC4); a rejection changes nothing and
 *      tells the person (AC3); HR can change someone's name directly with a reason (AC4);
 *  C — your own photo and HR's on anyone, PNG/JPEG/WebP only (AC5);
 *  D — the only HR Admin (nobody can approve her) doesn't see her own leave pages (AC6);
 *  every step shows on /audit (AC7). Email changes need real sign-in (checked on the real stack).
 */
const FIXTURES = path.join(__dirname, "fixtures");

async function checkPage(page: Page) {
  await expectNoHorizontalOverflow(page);
  await expectTapTargets(page);
  expect(await seriousA11yViolations(page)).toEqual([]);
}

const toast = (page: Page) => page.locator("[data-sonner-toast]").first();

test("a name change: requested with a reason, approved by HR, recorded — rejection changes nothing", async ({
  context,
  page,
}) => {
  await signInAs(context, "employee", USERS.ana);
  await page.goto("/profile");
  await expect(page.getByText("Email changes aren't available with demo sign-in.")).toBeVisible();
  await page.getByRole("button", { name: "Request a name change" }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByLabel("Last name").fill("Cruz");
  await dialog.getByRole("button", { name: "Send to HR" }).click();
  await expect(dialog.getByText(/Give a reason/)).toBeVisible(); // a reason is required
  await dialog.getByLabel("Reason").fill("Married in November");
  await checkPage(page);
  await dialog.getByRole("button", { name: "Send to HR" }).click();
  await expect(toast(page)).toContainText("Request sent to HR");
  const mine = page.getByRole("list", { name: "Your change requests" });
  await expect(mine).toContainText("Name → Ana Cruz");
  await expect(mine).toContainText("Waiting for HR");
  await expect(page.getByRole("button", { name: "Request a name change" })).toBeDisabled();

  // HR's queue (AC2): approve.
  await signInAs(context, "hr_admin", USERS.carla);
  await page.goto("/users?tab=identity");
  const queue = page.getByRole("list", { name: "Name and email change requests" });
  await expect(queue).toContainText("Ana Reyes");
  await expect(queue).toContainText("Reason: Married in November");
  await checkPage(page);
  await page.getByRole("button", { name: "Approve Ana Reyes's name change" }).click();
  await expect(toast(page)).toContainText("Ana Reyes's name change approved");
  await expect(page.getByText("No requests waiting")).toBeVisible();
  await page.goto("/users");
  await expect(page.getByRole("list", { name: "Users", exact: true })).toContainText("Ana Cruz");

  // The person sees the new name everywhere, and the decision.
  await signInAs(context, "employee", USERS.ana);
  await page.goto("/profile");
  await expect(page.getByRole("button", { name: /Ana Cruz/ })).toBeVisible(); // user menu
  await expect(mine).toContainText("Done");

  // A second request is rejected (AC3): nothing changes, and she's told why.
  await page.getByRole("button", { name: "Request a name change" }).click();
  await dialog.getByLabel("Last name").fill("Reyes-Cruz");
  await dialog.getByLabel("Reason").fill("Use both surnames");
  await dialog.getByRole("button", { name: "Send to HR" }).click();
  await expect(toast(page)).toContainText("Request sent to HR");
  await signInAs(context, "hr_admin", USERS.carla);
  await page.goto("/users?tab=identity");
  await page.getByRole("button", { name: "Reject Ana Cruz's name change" }).click();
  await dialog.getByLabel("Reason").fill("Please send the updated ID first");
  await checkPage(page);
  await dialog.getByRole("button", { name: "Reject" }).click();
  await expect(toast(page)).toContainText("Ana Cruz's name change rejected");

  await signInAs(context, "employee", USERS.ana);
  await page.goto("/notifications");
  await expect(page.getByText(/Your name change was rejected by Carla Diaz/)).toBeVisible();
  await page.goto("/profile");
  await expect(mine.getByRole("listitem").first()).toContainText("Rejected");
  await expect(mine.getByRole("listitem").first()).toContainText(
    "Reason: Please send the updated ID first",
  );
  await expect(page.getByRole("button", { name: /Ana Cruz/ })).toBeVisible(); // unchanged

  // AC7: every step on /audit.
  await signInAs(context, "hr_admin", USERS.carla);
  await page.goto("/audit?tab=history&history=identity");
  const events = page.getByRole("list", { name: "Identity changes" });
  await expect(events.getByRole("listitem")).toHaveCount(4); // requested, applied, requested, rejected
  await expect(events.getByRole("listitem").first()).toContainText("Rejected");
  await page.getByRole("tab", { name: "User changes" }).click();
  await expect(page.getByRole("list", { name: "User changes" })).toContainText(
    "Name: Ana Reyes → Ana Cruz",
  );
});

test("HR changes someone's name directly with a reason; never their own", async ({
  context,
  page,
}) => {
  await signInAs(context, "hr_admin", USERS.carla);
  await page.goto("/users");
  // Your own row has no "Change name" item.
  await page.getByRole("button", { name: "Actions for Carla Diaz" }).click();
  await expect(page.getByRole("menuitem", { name: "Edit", exact: true })).toBeVisible();
  await expect(page.getByRole("menuitem", { name: "Change name", exact: true })).toHaveCount(0);
  await page.keyboard.press("Escape");
  await userAction(page, "Ben Ortiz", "Change name");
  const dialog = page.getByRole("dialog");
  await dialog.getByLabel("First name").fill("Benjamin");
  // The exact error text: the dialog's instructions also say "Give a reason" (TASK-078).
  const reasonError = dialog.getByText("Give a reason (at least 3 characters).", { exact: true });
  await expect(reasonError).toHaveCount(0);
  await dialog.getByRole("button", { name: "Change name" }).click();
  await expect(reasonError).toBeVisible();
  await dialog.getByLabel("Reason").fill("Payroll record correction");
  await dialog.getByRole("button", { name: "Change name" }).click();
  await expect(toast(page)).toContainText("Name changed");
  await page.goto("/users?tab=changes");
  const changes = page.getByRole("list", { name: "User changes" });
  await expect(changes).toContainText("Name: Ben Ortiz → Benjamin Ortiz");
  await expect(changes).toContainText("Reason: Payroll record correction");

  await signInAs(context, "manager", USERS.ben);
  await page.goto("/notifications");
  await expect(
    page.getByText(/Carla Diaz changed your name\. Reason: Payroll record correction/),
  ).toBeVisible();
});

test("photos: your own (upload, replace, remove), HR on anyone, a fake image refused", async ({
  context,
  page,
}) => {
  // Through the visible button, as a person would (the file input itself is hidden).
  const choose = async (
    scope: Page | ReturnType<Page["getByRole"]>,
    name: string,
    file: string,
  ) => {
    const chooser = page.waitForEvent("filechooser");
    await scope.getByRole("button", { name }).click();
    await (await chooser).setFiles(path.join(FIXTURES, file));
  };
  await signInAs(context, "employee", USERS.ana);
  await page.goto("/profile");
  await choose(page, "Upload photo", "not-an-image.png");
  await expect(page.getByText("Choose a PNG, JPEG or WebP image.")).toBeVisible();
  await choose(page, "Upload photo", "avatar.png");
  await expect(toast(page)).toContainText("Photo saved");
  await expect(page.getByRole("img", { name: "Your photo" })).toBeVisible();
  // The image is served to signed-in people, as the stored type, never sniffed.
  const src = await page.locator('header img[src*="/photo"]').getAttribute("src");
  const res = await page.request.get(src!);
  expect(res.status()).toBe(200);
  expect(res.headers()["content-type"]).toBe("image/png");
  expect(res.headers()["x-content-type-options"]).toBe("nosniff");
  await page.reload(); // the photo persisted (and no toast animating during the scan)
  await expect(page.getByRole("img", { name: "Your photo" })).toBeVisible();
  await checkPage(page);
  await choose(page, "Replace photo", "avatar.png");
  await expect(toast(page)).toContainText("Photo saved");
  await page.getByRole("button", { name: "Remove photo" }).click();
  await expect(toast(page)).toContainText("Photo removed");
  await expect(page.getByRole("button", { name: "Upload photo" })).toBeVisible();

  await signInAs(context, "hr_admin", USERS.carla);
  await page.goto("/users");
  await userAction(page, "Jordan Lee", "Photo");
  const dialog = page.getByRole("dialog");
  await choose(dialog, "Upload photo: Jordan Lee", "avatar.png");
  await expect(toast(page)).toContainText("Photo saved");
  await expect(dialog.getByRole("button", { name: "Remove photo: Jordan Lee" })).toBeVisible();
  await expect(toast(page)).toHaveCount(0, { timeout: 10_000 });
  await checkPage(page);
  await dialog.getByRole("button", { name: "Done" }).click();
  await page.goto("/users?tab=changes");
  await expect(page.getByRole("list", { name: "User changes" })).toContainText(
    "Profile photo changed",
  );
});

test("AC6: the only HR Admin — nobody can approve her — doesn't see her own leave pages", async ({
  context,
  page,
}) => {
  const MINE = ["New request", "My requests", "Balance", "Weekend & holiday work"];
  await signInAs(context, "hr_admin", USERS.carla);
  await page.goto("/dashboard");
  await expect(page.getByText(/Nobody can approve your leave requests yet/)).toBeVisible();
  await expect(page.getByRole("heading", { name: "Your balance" })).toHaveCount(0);
  await page.getByRole("button", { name: "Open navigation menu" }).click();
  const nav = page.getByRole("navigation", { name: "Main" });
  for (const label of MINE) await expect(nav.getByRole("link", { name: label })).toHaveCount(0);
  await expect(nav.getByRole("link", { name: "Payroll" })).toBeVisible();
  await page.keyboard.press("Escape");
  for (const url of ["/requests/new", "/requests", "/balance", "/work-requests"]) {
    await page.goto(url);
    await expect(
      page.getByRole("heading", { name: "Nobody can approve your requests yet" }),
    ).toBeVisible();
  }
  await checkPage(page);

  // Anyone with an approver keeps them.
  await signInAs(context, "employee", USERS.ana);
  await page.goto("/dashboard");
  await page.getByRole("button", { name: "Open navigation menu" }).click();
  for (const label of MINE) await expect(nav.getByRole("link", { name: label })).toBeVisible();
});
