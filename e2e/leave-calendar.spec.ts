import type { BrowserContext, Page } from "@playwright/test";
import {
  expect,
  expectNoHorizontalOverflow,
  expectTapTargets,
  future,
  seriousA11yViolations,
  signInAs,
  test,
  USERS,
} from "./helpers";

/**
 * TASK-060 (TASK-061 AC2/AC3, moved) — the leave calendar on /requests/new, at every viewport
 * project (mobile-375, mobile-320, landscape): weekends and holidays are MUTED but SELECTABLE
 * (never disabled), the selected range visibly includes them, the counted total excludes them,
 * the calendar and the date inputs stay in sync, it works from the keyboard, and it passes axe in
 * light and dark.
 */
const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];
/** The day button's accessible name starts with e.g. "Saturday 6 March 2027". */
function dayName(iso: string): RegExp {
  const d = new Date(`${iso}T00:00:00Z`);
  const words = `${WEEKDAYS[d.getUTCDay()]} ${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
  return new RegExp(`^(Today, )?${words}\\b`);
}
const shift = (iso: string, days: number) => {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
};
const setTheme = (context: BrowserContext, value: string) =>
  context.addCookies([{ name: "lt-theme", value, url: test.info().project.use.baseURL! }]);

async function pickRange(page: Page) {
  const monday = future("2027-03-01");
  await page.locator('main button[role="combobox"]').click();
  await page.getByRole("option", { name: /Vacation/ }).click();
  // TASK-068: only the start is typed, so the next day picked on the calendar is the END.
  await page.locator('input[name="startDate"]').fill(monday);
  return monday;
}

test("weekends are muted but selectable; the range includes them; only working days are counted", async ({
  context,
  page,
}) => {
  await signInAs(context, "employee", USERS.ana);
  await page.goto("/requests/new");
  await expect(
    page.getByText("Grey days (weekends and holidays) can be part of your range"),
  ).toBeVisible();
  const monday = await pickRange(page);
  const saturday = shift(monday, 5);

  // The calendar followed the typed date; Saturday is announced as not counted, and NOT disabled.
  const sat = page.getByRole("button", { name: dayName(saturday) });
  await expect(sat).toHaveAccessibleName(/weekend, not counted as a leave day$/);
  await expect(sat).toBeEnabled();
  await expect(sat).not.toHaveAttribute("aria-disabled", "true");

  await sat.click(); // extends the range Monday → Saturday
  await expect(page.locator('input[name="endDate"]')).toHaveValue(saturday);
  await expect(page.getByText("5 days requested (working days")).toBeVisible();
  await expect(page.getByText(/\(6 calendar days\)/)).toBeVisible();
  await expect(page.getByRole("button", { name: dayName(saturday) })).toHaveAccessibleName(
    /, selected, weekend, not counted/,
  );

  // Keyboard: with the end open again, from Saturday → to Sunday and Enter ends the range there;
  // still 5 counted. (TASK-068: on a complete range, Enter would start a new selection.)
  await page.locator('input[name="endDate"]').fill("");
  await page.getByRole("button", { name: dayName(saturday) }).focus();
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("Enter");
  await expect(page.locator('input[name="endDate"]')).toHaveValue(shift(monday, 6));
  await expect(page.getByText("5 days requested (working days")).toBeVisible();
  await expect(page.getByText(/\(7 calendar days\)/)).toBeVisible();

  await expectNoHorizontalOverflow(page);
  await expectTapTargets(page);
  expect(await seriousA11yViolations(page)).toEqual([]);
});

test("a holiday is muted, selectable, not counted — and named with its type (TASK-061 AC1)", async ({
  context,
  page,
}) => {
  await signInAs(context, "employee", USERS.ana);
  await page.goto("/requests/new");
  await page.locator('main button[role="combobox"]').click();
  await page.getByRole("option", { name: /Vacation/ }).click();
  // The seeded sample holiday: Friday 25 December 2026.
  await page.locator('input[name="startDate"]').fill("2026-12-21"); // the click below is the end
  const christmas = page.getByRole("button", { name: dayName("2026-12-25") });
  await expect(christmas).toHaveAccessibleName(
    /holiday: Christmas Day \(sample\) \(Regular holiday\), not counted as a leave day$/,
  );
  await expect(christmas).toBeEnabled();
  await christmas.click();
  await expect(page.locator('input[name="endDate"]')).toHaveValue("2026-12-25");
  await expect(page.getByText("4 days requested (working days")).toBeVisible();
  const list = page.getByRole("list", { name: "Holidays in your range (not counted)" });
  await expect(list).toContainText("Christmas Day (sample) (Regular holiday)");
  await expect(list.getByRole("listitem")).toHaveCount(1);
});

test("TASK-061 AC4 / TASK-084: the balance left after the request — tracked types only; the excess shows as unpaid", async ({
  context,
  page,
}) => {
  await signInAs(context, "employee", USERS.ana);
  await page.goto("/requests/new");
  const choose = async (type: RegExp) => {
    await page.locator('main button[role="combobox"]').click();
    await page.getByRole("option", { name: type }).click();
    await expect(page.getByRole("listbox")).toBeHidden(); // closed before reading / axe
  };
  const monday = future("2027-03-01");
  await page.locator('input[name="startDate"]').fill(monday);
  await page.locator('input[name="endDate"]').fill(shift(monday, 1)); // 2 working days

  await choose(/^Sick/); // 5 available
  await expect(page.getByText("Available after this request: 3 days of Sick")).toBeVisible();
  await choose(/^Vacation/); // 0.25 available (11.25 confirmed − 11 pending)
  await expect(page.getByText("0.25 days paid + 1.75 days unpaid")).toBeVisible();
  await expect(page.getByText(/Available after this request/)).toHaveCount(0);
  await choose(/^Unpaid/); // not tracked: no balance line
  await expect(page.getByText(/Available after this request/)).toHaveCount(0);
  expect(await seriousA11yViolations(page)).toEqual([]);
});

test("TASK-084: a tracked type with nothing available is disabled in the dropdown; Unpaid never is", async ({
  context,
  page,
}) => {
  // Sam: Vacation 3.75 − 3.75 pending = 0 available; Sick 4.
  await signInAs(context, "employee", "00000000-0000-4000-8000-000000000104");
  await page.goto("/requests/new");
  await page.locator('main button[role="combobox"]').click();
  await expect(page.getByRole("option", { name: /^Vacation/ })).toHaveAttribute(
    "aria-disabled",
    "true",
  );
  await expect(page.getByRole("option", { name: /^Vacation/ })).toContainText("none available");
  await expect(page.getByRole("option", { name: /^Sick/ })).not.toHaveAttribute(
    "aria-disabled",
    "true",
  );
  await expect(page.getByRole("option", { name: /^Unpaid/ })).not.toHaveAttribute(
    "aria-disabled",
    "true",
  );
});

test("dark theme: the calendar with a selected range passes axe (contrast)", async ({
  context,
  page,
}) => {
  await setTheme(context, "dark");
  await signInAs(context, "employee", USERS.ana);
  await page.goto("/requests/new");
  const monday = await pickRange(page);
  await page.getByRole("button", { name: dayName(shift(monday, 6)) }).click();
  await expect(page.getByText(/\(7 calendar days\)/)).toBeVisible();
  await expectNoHorizontalOverflow(page);
  expect(await seriousA11yViolations(page)).toEqual([]);
});
