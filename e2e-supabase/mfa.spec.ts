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

test("a password reset for someone with an authenticator needs a code from it", async ({
  page,
}) => {
  const email = testEmail("mfa-reset", RUN);
  await createLinkedUser(sql, admin, {
    email,
    name: "E2E MFA Reset",
    role: "employee",
    password: PASSWORD,
  });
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
