import { randomBytes } from "node:crypto";
import { expect, type Page, test } from "@playwright/test";
import { createClient } from "@supabase/supabase-js";
import postgres from "postgres";
import { expectNoHorizontalOverflow } from "../e2e/helpers";
import {
  cleanupTestIdentities,
  createLinkedUser,
  emailedCode,
  emailedLink,
  type Env,
} from "./harness";
import { testEmail } from "./identities";
import { setUpAuthenticator, totp, wrongTotp } from "./totp";

/**
 * TASK-046 (US-14) against local Supabase (see playwright.supabase.config.ts): REAL TOTP factors
 * and emailed codes, computed / read the way a person would (authenticator secret, Mailpit).
 *  AC1: an HR Admin can't reach the app without a verified authenticator code.
 *  AC2: the set-up shows a QR code (and key) and recovery guidance.
 *  AC3: emailed one-time codes are single use (and expire — otp_expiry in supabase/config.toml).
 * Identities are created per test under @e2e-auth.leavetrack.test and deleted afterwards.
 */
const env: Env = {
  apiUrl: process.env.SUPABASE_E2E_API_URL!,
  dbUrl: process.env.SUPABASE_E2E_DB_URL!,
  serviceKey: process.env.SUPABASE_E2E_SERVICE_ROLE_KEY!,
  mailUrl: process.env.SUPABASE_E2E_MAIL_URL!,
};
const ANON_KEY = process.env.SUPABASE_E2E_ANON_KEY!;
const PASSWORD = "a-strong-local-test-password";
const RUN = `${Date.now().toString(36)}${randomBytes(3).toString("hex")}`;
const noSession = { auth: { autoRefreshToken: false, persistSession: false } };
const admin = createClient(env.apiUrl, env.serviceKey, noSession);
const anon = createClient(env.apiUrl, ANON_KEY, noSession);
const sql = postgres(env.dbUrl, { max: 1 });

test.beforeAll(async () => {
  await cleanupTestIdentities(env, sql, admin);
});
test.afterEach(async () => {
  await cleanupTestIdentities(env, sql, admin);
});
test.afterAll(async () => sql.end({ timeout: 5 }));

const appAlert = (page: Page) =>
  page
    .getByRole("alert")
    .and(page.locator('[data-slot="alert"]'))
    .filter({ hasNotText: "Local development only" });

async function signIn(page: Page, email: string, password = PASSWORD) {
  await page.goto("/login");
  await page.getByLabel("Work email").fill(email);
  await page.getByLabel("Password", { exact: true }).fill(password);
  await page.getByRole("button", { name: "Sign in" }).click();
}
async function signOut(page: Page) {
  await page.getByRole("button", { name: /account menu/ }).click();
  await page.getByRole("menuitem", { name: "Sign out" }).click();
  await expect(page).toHaveURL(/\/login$/);
}
async function enterCode(page: Page, code: string) {
  await page.getByLabel("Authenticator code").fill(code);
  await page.getByRole("button", { name: "Verify and sign in" }).click();
}
/**
 * TASK-063: HR's "Allow two-step verification" switch, set directly for the tests that are not
 * about the switch itself. Attributed to a TEST user, so the harness cleanup removes the row and
 * the local stack's setting never leaks out of a test run: a switch somebody set by hand on the
 * local stack is reset to its default (off) by the suite's cleanup.
 */
async function setTwoStepSwitch(byTestUserId: string, on: boolean) {
  await sql`
    insert into app_settings (key, value, updated_by)
    values ('two_step_available', ${on ? "1" : "0"}::text::jsonb, ${byTestUserId})
    on conflict (key) do update set value = excluded.value, updated_by = excluded.updated_by`;
}
const events = (userId: string) =>
  sql<{ action: string }[]>`
    select action from user_admin_events where user_id = ${userId} and action like 'mfa_%' order by seq`;

test("AC1/AC2: an HR Admin sets up an authenticator on first sign-in, then needs a code every time", async ({
  page,
}) => {
  const email = testEmail("mfa-hr", RUN);
  const { userId } = await createLinkedUser(sql, admin, {
    email,
    name: "E2E MFA HR",
    role: "hr_admin",
    password: PASSWORD,
  });

  await signIn(page, email);
  await expect(page).toHaveURL(/\/login\/mfa$/);
  await expect(page.getByRole("heading", { name: "Set up two-step verification" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "If you lose your phone" })).toBeVisible(); // AC2
  await expectNoHorizontalOverflow(page);

  // No way around it: the app refuses every page until the code is verified.
  await page.goto("/dashboard");
  await expect(page).toHaveURL(/\/login/);
  await page.goto("/login/mfa");

  // A wrong first code is refused; the right one signs in.
  await page.getByRole("button", { name: /Set up authenticator app/ }).click();
  await expect(page.getByRole("img", { name: /QR code/ })).toBeVisible(); // AC2
  const secret = (await page.locator("code").first().innerText()).replace(/\s+/g, "");
  await page.getByLabel("Code from the app").fill(wrongTotp(secret));
  await page.getByRole("button", { name: "Verify and sign in" }).click();
  await expect(appAlert(page)).toContainText("That code didn't work");
  await page.getByLabel("Code from the app").fill(totp(secret));
  await page.getByRole("button", { name: "Verify and sign in" }).click();
  await expect(page).toHaveURL(/\/dashboard$/);
  expect(await events(userId)).toEqual([{ action: "mfa_enrolled" }]); // audited

  // The bell carries the security alert.
  const [alert] = await sql<{ type: string }[]>`
    select type from notifications where recipient_id = ${userId} order by created_at desc limit 1`;
  expect(alert?.type).toBe("security.mfa_changed");

  // Next sign-in: password, then a code — a wrong one keeps them out.
  await signOut(page);
  await signIn(page, email);
  await expect(page.getByRole("heading", { name: "Two-step verification" })).toBeVisible();
  await enterCode(page, wrongTotp(secret));
  await expect(appAlert(page)).toContainText("That code didn't work");
  await enterCode(page, totp(secret));
  await expect(page).toHaveURL(/\/dashboard$/);

  // Profile: on, and the last app can't be removed by an HR Admin.
  await page.goto("/profile");
  await expect(page.getByText(/^On — /)).toBeVisible();
  await expect(page.getByText("Required for HR Admins", { exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: /^Remove Authenticator app/ })).toHaveCount(0);
});

test("TASK-044 regression: an HR Admin changes the password and stays signed in", async ({
  page,
}) => {
  const email = testEmail("mfa-hr-pw", RUN);
  await createLinkedUser(sql, admin, {
    email,
    name: "E2E MFA PW",
    role: "hr_admin",
    password: PASSWORD,
  });
  await signIn(page, email);
  await setUpAuthenticator(page, /Set up authenticator app/, "Verify and sign in");
  await expect(page).toHaveURL(/\/dashboard$/);

  await page.goto("/profile");
  const newPassword = "another-strong-local-password";
  await page.getByLabel("Current password", { exact: true }).fill(PASSWORD);
  await page.getByLabel("New password", { exact: true }).fill(newPassword);
  await page.getByLabel("Repeat the new password", { exact: true }).fill(newPassword);
  await page.getByRole("button", { name: "Change password" }).click();
  await expect(page.getByText(/^Password changed\./)).toBeVisible();
  // Still signed in (the session kept its aal2) — a fresh page load works.
  await page.goto("/audit");
  await expect(page).toHaveURL(/\/audit$/);
});

test("optional for employees: turn it on from Profile, sign in with a code, turn it off", async ({
  page,
}) => {
  const email = testEmail("mfa-emp", RUN);
  const { userId } = await createLinkedUser(sql, admin, {
    email,
    name: "E2E MFA Employee",
    role: "employee",
    password: PASSWORD,
  });
  await setTwoStepSwitch(userId, true); // HR has allowed it (TASK-063)
  await signIn(page, email);
  await expect(page).toHaveURL(/\/dashboard$/); // off by default: no second step

  await page.goto("/profile");
  await expect(page.getByText(/^Off — /)).toBeVisible();
  const secret = await setUpAuthenticator(page, /Set up authenticator app/, "Verify and turn on");
  await expect(page.getByText(/^On — /)).toBeVisible();

  await signOut(page);
  await signIn(page, email);
  await expect(page).toHaveURL(/\/login\/mfa$/);
  await enterCode(page, totp(secret));
  await expect(page).toHaveURL(/\/dashboard$/);

  await page.goto("/profile");
  await page.getByRole("button", { name: "Remove Authenticator app 1" }).click();
  await page.getByRole("alertdialog").getByRole("button", { name: "Remove" }).click();
  await expect(page.getByText(/^Off — /)).toBeVisible();
  expect(await events(userId)).toEqual([{ action: "mfa_enrolled" }, { action: "mfa_removed" }]);

  await signOut(page);
  await signIn(page, email);
  await expect(page).toHaveURL(/\/dashboard$/);
});

test("TASK-064: an HR Admin resets a colleague's lost authenticator from the Users page", async ({
  page,
}) => {
  const hrEmail = testEmail("mfa-reset-hr", RUN);
  const empEmail = testEmail("mfa-reset-emp", RUN);
  const { userId: hrId } = await createLinkedUser(sql, admin, {
    email: hrEmail,
    name: "E2E Reset HR",
    role: "hr_admin",
    password: PASSWORD,
  });
  const { userId: empId } = await createLinkedUser(sql, admin, {
    email: empEmail,
    name: "E2E Reset Employee",
    role: "employee",
    password: PASSWORD,
  });
  await setTwoStepSwitch(empId, true);

  // The employee turns two-step on, then "loses" the app (the secret is never used again).
  await signIn(page, empEmail);
  await page.goto("/profile");
  await setUpAuthenticator(page, /Set up authenticator app/, "Verify and turn on");
  await expect(page.getByText(/^On — /)).toBeVisible();
  await signOut(page);
  await signIn(page, empEmail);
  await expect(page).toHaveURL(/\/login\/mfa$/); // a code is asked for: they cannot get in

  // The HR Admin signs in (their own authenticator) and resets it from the app.
  await page.goto("/login");
  await signIn(page, hrEmail);
  await page.getByRole("button", { name: /Set up authenticator app/ }).click();
  const hrSecret = (await page.locator("code").first().innerText()).replace(/\s+/g, "");
  await page.getByLabel("Code from the app").fill(totp(hrSecret));
  await page.getByRole("button", { name: "Verify and sign in" }).click();
  await expect(page).toHaveURL(/\/dashboard$/);

  await page.goto("/users?q=E2E Reset");
  // AC4: no reset control on your own row.
  // (TASK-083: row actions are in a menu.)
  await page.getByRole("button", { name: "Actions for E2E Reset HR" }).click();
  await expect(page.getByRole("menuitem", { name: "Edit", exact: true })).toBeVisible();
  await expect(page.getByRole("menuitem", { name: "Reset two-step", exact: true })).toHaveCount(0);
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Actions for E2E Reset Employee" }).click();
  await page.getByRole("menuitem", { name: "Reset two-step", exact: true }).click();
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "Reset two-step verification" })
    .click();
  await expect(page.getByText("Two-step verification reset for E2E Reset Employee")).toBeVisible();

  // AC2: audited with the HR Admin as actor, the person notified.
  const [row] = await sql<{ actor_id: string }[]>`
    select actor_id from user_admin_events where user_id = ${empId} and action = 'mfa_reset'`;
  expect(row?.actor_id).toBe(hrId);
  const [alert] = await sql<{ type: string }[]>`
    select type from notifications where recipient_id = ${empId} order by created_at desc limit 1`;
  expect(alert?.type).toBe("security.mfa_changed");

  // They sign in with the password alone again.
  await signOut(page);
  await signIn(page, empEmail);
  await expect(page).toHaveURL(/\/dashboard$/);
});

test("a password reset for someone with an authenticator needs a code from it", async ({
  page,
}) => {
  const email = testEmail("mfa-reset", RUN);
  const { userId } = await createLinkedUser(sql, admin, {
    email,
    name: "E2E MFA Reset",
    role: "employee",
    password: PASSWORD,
  });
  await setTwoStepSwitch(userId, true); // HR has allowed it (TASK-063)
  await signIn(page, email);
  await expect(page).toHaveURL(/\/dashboard$/);
  await page.goto("/profile");
  const secret = await setUpAuthenticator(page, /Set up authenticator app/, "Verify and turn on");
  await expect(page.getByText(/^On — /)).toBeVisible();
  await signOut(page);

  await page.goto("/forgot-password");
  await page.getByLabel("Work email").fill(email);
  await page.getByRole("button", { name: "Email me a reset link" }).click();
  await page.goto(await emailedLink(env.mailUrl, email));
  await expect(page).toHaveURL(/\/auth\/set-password$/);
  const fresh = "a-brand-new-local-password";
  await page.getByLabel("New password", { exact: true }).fill(fresh);
  await page.getByLabel("Repeat new password").fill(fresh);
  await page.getByLabel("Authenticator code").fill(wrongTotp(secret));
  await page.getByRole("button", { name: "Set password and sign in" }).click();
  await expect(appAlert(page)).toContainText("That code didn't work");
  await page.getByLabel("New password", { exact: true }).fill(fresh);
  await page.getByLabel("Repeat new password").fill(fresh);
  await page.getByLabel("Authenticator code").fill(totp(secret));
  await page.getByRole("button", { name: "Set password and sign in" }).click();
  await expect(page).toHaveURL(/\/dashboard$/);
});

test("AC3: sign in with an emailed code — it works once, expires; unknown addresses get the same answer", async ({
  page,
}) => {
  const email = testEmail("mfa-code", RUN);
  await createLinkedUser(sql, admin, {
    email,
    name: "E2E Code",
    role: "employee",
    password: PASSWORD,
  });

  // Unknown address: same message, no account created (no self-registration).
  const stranger = testEmail("mfa-nobody", RUN);
  await page.goto("/login?method=code");
  await page.getByLabel("Work email").fill(stranger);
  await page.getByRole("button", { name: "Email me a code" }).click();
  await expect(
    page.getByRole("status").filter({ hasText: "a 6-digit code is on its way" }),
  ).toBeVisible();
  const { data } = await admin.auth.admin.listUsers({ perPage: 1000 });
  expect(data.users.some((u) => u.email === stranger)).toBe(false);

  await page.goto("/login");
  await page.getByRole("link", { name: "Email me a sign-in code instead" }).click();
  await expect(page).toHaveURL(/method=code/);
  const since = new Date(Date.now() - 2000);
  await page.getByLabel("Work email").fill(email);
  await page.getByRole("button", { name: "Email me a code" }).click();
  const code = await emailedCode(env.mailUrl, email, since);
  await expectNoHorizontalOverflow(page);
  await page.getByLabel("Code from the email").fill(code);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/\/dashboard$/);

  // Single use: the provider refuses the same code again.
  const replay = await anon.auth.verifyOtp({ email, token: code, type: "email" });
  expect(replay.error).not.toBeNull();

  // Expiry (otp_expiry = 600 s): a fresh code entered "11 minutes" after it was sent is refused.
  // Only THIS test identity's send time is moved back (the address is in the test domain).
  const sentAt = new Date(Date.now() - 2000);
  await anon.auth.signInWithOtp({ email, options: { shouldCreateUser: false } });
  const late = await emailedCode(env.mailUrl, email, sentAt);
  expect(email).toMatch(/@e2e-auth\.leavetrack\.test$/);
  await sql`update auth.users set recovery_sent_at = now() - interval '11 minutes'
             where lower(email) = lower(${email})`;
  const expired = await anon.auth.verifyOtp({ email, token: late, type: "email" });
  expect(expired.error?.code).toBe("otp_expired");
});

test("TASK-063: HR's switch gates new set-ups; people who have one keep it and can turn it off", async ({
  page,
  browser,
}) => {
  // HR (an HR Admin always uses two-step verification), and an Employee.
  const hrEmail = testEmail("sw-hr", RUN);
  const empEmail = testEmail("sw-emp", RUN);
  const { userId: hrId } = await createLinkedUser(sql, admin, {
    email: hrEmail,
    name: "E2E Switch HR",
    role: "hr_admin",
    password: PASSWORD,
  });
  const { userId: empId } = await createLinkedUser(sql, admin, {
    email: empEmail,
    name: "E2E Switch Employee",
    role: "employee",
    password: PASSWORD,
  });
  await setTwoStepSwitch(hrId, false); // a known start: the default (off), whatever was set by hand
  const hrSecret = await (async () => {
    await signIn(page, hrEmail);
    return setUpAuthenticator(page, /Set up authenticator app/, "Verify and sign in");
  })();
  await expect(page).toHaveURL(/\/dashboard$/);

  const emp = await browser.newContext();
  const empPage = await emp.newPage();
  try {
    // 1. Switch OFF (the default): the Employee can't set one up — and is told why.
    await signIn(empPage, empEmail);
    await expect(empPage).toHaveURL(/\/dashboard$/);
    await empPage.goto("/profile");
    await expect(empPage.getByText("HR hasn't turned on two-step verification yet.")).toBeVisible();
    await expect(empPage.getByRole("button", { name: /Set up authenticator app/ })).toHaveCount(0);

    // 2. HR turns it on from Settings (the page toggle, saved and recorded).
    await page.goto("/settings");
    const toggle = page.getByRole("switch", { name: /Allow two-step verification/ });
    await expect(toggle).toHaveAttribute("aria-checked", "false");
    await toggle.click();
    await page.getByRole("button", { name: "Save Allow two-step verification" }).click();
    await expect(page.locator("[data-sonner-toast]").first()).toContainText("saved");
    const [saved] = await sql<{ value: unknown; updated_by: string }[]>`
      select value, updated_by from app_settings where key = 'two_step_available'`;
    expect(saved).toMatchObject({ value: 1, updated_by: hrId });

    // 3. The Employee can now set one up and sign in with a code.
    await empPage.goto("/profile");
    const secret = await setUpAuthenticator(
      empPage,
      /Set up authenticator app/,
      "Verify and turn on",
    );
    await expect(empPage.getByText(/^On — /)).toBeVisible();
    // …and a second device (two apps: the order they are removed in matters, see step 5).
    await setUpAuthenticator(empPage, /Add another authenticator app/, "Verify and turn on");
    await expect(
      empPage.getByRole("list", { name: "Your authenticator apps" }).getByRole("listitem"),
    ).toHaveCount(2);

    // 4. HR turns it OFF again: the Employee keeps theirs — still asked for a code at sign-in —
    //    and sees that new set-ups are paused, but can turn it off themselves.
    await page.goto("/settings");
    await page.getByRole("switch", { name: /Allow two-step verification/ }).click();
    await page.getByRole("button", { name: "Save Allow two-step verification" }).click();
    await expect(page.locator("[data-sonner-toast]").first()).toContainText("saved");
    await empPage.getByRole("button", { name: /account menu/ }).click();
    await empPage.getByRole("menuitem", { name: "Sign out" }).click();
    await signIn(empPage, empEmail);
    await expect(empPage).toHaveURL(/\/login\/mfa$/); // the code is still required
    await enterCode(empPage, totp(secret));
    await expect(empPage).toHaveURL(/\/dashboard$/);
    await empPage.goto("/profile");
    await expect(empPage.getByText(/HR isn't allowing new set-ups right now/)).toBeVisible();
    await expect(
      empPage.getByRole("button", { name: /Add another authenticator app/ }),
    ).toHaveCount(0);

    // 5. The Employee turns it off with a code from the app they signed in with — the one whose
    //    removal downgrades the session — so it must be removed LAST: both go (audited), and they
    //    sign in with a password only.
    await empPage.getByRole("button", { name: "Turn off two-step verification" }).click();
    const dialog = empPage.getByRole("alertdialog");
    await dialog.getByLabel("Authenticator code").fill(wrongTotp(secret));
    await dialog.getByRole("button", { name: "Turn off" }).click();
    await expect(dialog.locator('[data-slot="alert"]')).toContainText("That code didn't work"); // a code is needed
    await dialog.getByLabel("Authenticator code").fill(totp(secret));
    await dialog.getByRole("button", { name: "Turn off" }).click();
    await expect(empPage.getByText(/^Off — HR hasn't turned on/)).toBeVisible();
    expect(await events(empId)).toEqual([
      { action: "mfa_enrolled" },
      { action: "mfa_enrolled" },
      { action: "mfa_removed" },
      { action: "mfa_removed" },
    ]);

    // 6. An HR Admin has no 'turn off' and the switch never applies to them.
    await page.goto("/profile");
    await expect(page.getByRole("button", { name: "Turn off two-step verification" })).toHaveCount(
      0,
    );
    await expect(page.getByText("Required for HR Admins", { exact: true })).toBeVisible();
    expect(hrSecret).toBeTruthy();
  } finally {
    await emp.close();
  }
});
