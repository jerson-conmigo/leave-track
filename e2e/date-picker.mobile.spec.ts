import type { Page } from "@playwright/test";
import {
  daysFromToday,
  expect,
  expectNoHorizontalOverflow,
  expectTapTargets,
  signInAs,
  test,
  USERS,
} from "./helpers";

/**
 * TASK-068 — the leave date picker on /requests/new, clicked like a user: the approved click
 * rules (C1), the maximum length in the calendar (H1) and a selected day that stays readable
 * under the pointer (H2). Dates are in the month two months ahead, so none is ever in the past.
 */
const MONTHS =
  "January February March April May June July August September October November December".split(
    " ",
  );
const WEEKDAYS = "Sunday Monday Tuesday Wednesday Thursday Friday Saturday".split(" ");
const DAY_MS = 86_400_000;

const monthsAhead = 2;
const base = new Date(`${daysFromToday(0)}T00:00:00Z`);
const target = new Date(Date.UTC(base.getUTCFullYear(), base.getUTCMonth() + monthsAhead, 1));
/** The first Monday of that month, so offsets 0–4 are Monday to Friday. */
const monday = new Date(+target + ((8 - target.getUTCDay()) % 7) * DAY_MS);
/** ISO date `n` days after that Monday. */
const iso = (n: number) => new Date(+monday + n * DAY_MS).toISOString().slice(0, 10);

const dayName = (date: string) => {
  const d = new Date(`${date}T00:00:00Z`);
  return new RegExp(
    `^(Today, )?${WEEKDAYS[d.getUTCDay()]} ${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`,
  );
};
const day = (page: Page, n: number) => page.getByRole("button", { name: dayName(iso(n)) });
const start = (page: Page) => page.locator('input[name="startDate"]');
const end = (page: Page) => page.locator('input[name="endDate"]');
const expectRange = async (page: Page, from: number, to: number) => {
  await expect(start(page)).toHaveValue(iso(from));
  await expect(end(page)).toHaveValue(iso(to));
};
const next = (page: Page) => page.getByRole("button", { name: /Go to the Next Month/ });

async function openForm(context: Parameters<typeof signInAs>[0], page: Page) {
  await signInAs(context, "employee", USERS.ana);
  await page.goto("/requests/new");
  for (let i = 0; i < monthsAhead; i++) await next(page).click();
  await expect(day(page, 0)).toBeVisible();
}

test("click start, click end; a click on a complete range starts a new selection (C1)", async ({
  context,
  page,
}) => {
  await openForm(context, page);
  await day(page, 0).click();
  await expectRange(page, 0, 0);
  await expect(page.getByText("Choose an end date, or submit for one day")).toBeVisible();
  await day(page, 4).click();
  await expectRange(page, 0, 4);
  await expect(page.getByText("Choose an end date, or submit for one day")).toHaveCount(0);

  await day(page, 14).click(); // after the range
  await expectRange(page, 14, 14);
  await day(page, 18).click();
  await expectRange(page, 14, 18);
  await day(page, 16).click(); // inside the range
  await expectRange(page, 16, 16);
});

test("an earlier day while waiting becomes the start; the same day twice is one day", async ({
  context,
  page,
}) => {
  await openForm(context, page);
  await day(page, 9).click();
  await day(page, 2).click();
  await expectRange(page, 2, 2);
  await expect(page.getByText("Choose an end date, or submit for one day")).toBeVisible();
  await day(page, 2).click();
  await expectRange(page, 2, 2);
  await expect(page.getByText("Choose an end date, or submit for one day")).toHaveCount(0);
  await day(page, 3).click(); // the one-day leave was complete: a new selection
  await expectRange(page, 3, 3);
});

test("typed dates, a changed start and Clear all reset the waiting state", async ({
  context,
  page,
}) => {
  await openForm(context, page);
  await start(page).fill(iso(0));
  await day(page, 3).click(); // typed start only: this is the end
  await expectRange(page, 0, 3);

  await day(page, 7).click(); // new selection, waiting on 7
  await start(page).fill(iso(1));
  await end(page).fill(iso(2)); // typed both: complete
  await day(page, 10).click();
  await expectRange(page, 10, 10);

  await page.getByRole("button", { name: "Clear" }).click();
  await expect(start(page)).toHaveValue("");
  for (let i = 0; i < monthsAhead; i++) {
    if (!(await day(page, 4).isVisible())) await next(page).click();
  }
  await day(page, 4).click();
  await expectRange(page, 4, 4);
});

test("while choosing the end, days past the maximum are disabled and the UI says why (H1)", async ({
  context,
  page,
}) => {
  await openForm(context, page);
  await day(page, 0).click();
  const note = page.getByText(/Latest end date: .* \(90 days at most\)/);
  await expect(note).toBeVisible();
  await expect(note).toContainText("pick an end date first");
  for (let i = 0; i < 3; i++) await next(page).click(); // the month holding day 89 / 90
  const last = page.getByRole("button", { name: dayName(iso(89)) });
  if (!(await last.isVisible())) await next(page).click();
  await expect(last).toBeEnabled(); // day 90
  const over = page.getByRole("button", { name: dayName(iso(90)) });
  if (await over.isVisible())
    await expect(over).toBeDisabled(); // day 91
  else {
    await next(page).click();
    await expect(over).toBeDisabled();
  }

  // After completing a range there is no upper limit: a much later start can be picked.
  await page.getByRole("button", { name: "Clear" }).click();
  await start(page).fill(iso(0));
  await end(page).fill(iso(1));
  await expect(day(page, 1)).toBeVisible();
  for (let i = 0; i < 5; i++) await next(page).click();
  const later = page
    .getByRole("grid")
    .getByRole("button", { name: /Monday/ })
    .first();
  await expect(later).toBeEnabled();
  await later.click();
  await expect(end(page)).toHaveValue(await start(page).inputValue());
  await expect(start(page)).not.toHaveValue(iso(0));
});

test("keyboard selection follows the same rules", async ({ context, page }) => {
  await openForm(context, page);
  await day(page, 0).focus();
  await page.keyboard.press("Enter");
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("Enter");
  await expectRange(page, 0, 2);
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Enter");
  await expectRange(page, 9, 9);
});

test("weekends stay selectable and are not counted; layout holds", async ({ context, page }) => {
  await openForm(context, page);
  await day(page, 4).click(); // Friday
  await day(page, 5).click(); // Saturday
  await expectRange(page, 4, 5);
  await expect(page.getByText("1 day requested")).toBeVisible();
  await expectNoHorizontalOverflow(page);
  await expectTapTargets(page, "main");
});

test.describe("with a mouse", () => {
  test.use({ viewport: { width: 1100, height: 900 }, isMobile: false, hasTouch: false });

  /** WCAG contrast of an element's text against its own background, as painted. */
  const contrast = (page: Page, n: number) =>
    day(page, n).evaluate((el) => {
      const rgb = (css: string) => {
        const c = document.createElement("canvas").getContext("2d")!;
        c.fillStyle = css;
        c.fillRect(0, 0, 1, 1);
        return [...c.getImageData(0, 0, 1, 1).data].slice(0, 3);
      };
      const lum = (v: number[]) => {
        const [r, g, b] = v.map((x) => {
          const s = x / 255;
          return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
        });
        return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
      };
      el.getAnimations().forEach((a) => a.finish());
      const style = getComputedStyle(el);
      const [hi, lo] = [lum(rgb(style.color)), lum(rgb(style.backgroundColor))].sort(
        (a, b) => b - a,
      );
      return (hi! + 0.05) / (lo! + 0.05);
    });

  for (const theme of ["light", "dark"] as const) {
    test(`selected start and end stay readable under the pointer, ${theme} (H2)`, async ({
      context,
      page,
    }) => {
      await page.emulateMedia({ colorScheme: theme });
      await openForm(context, page);
      await day(page, 0).click();
      await day(page, 4).click();
      for (const n of [0, 4]) {
        await day(page, n).hover();
        expect(await contrast(page, n), `day offset ${n}`).toBeGreaterThanOrEqual(4.5);
      }
    });
  }
});

const waitingText = (page: Page) => page.getByText("Choose an end date, or submit for one day");

test("a rejected Submit ends the waiting: the next click is a new selection", async ({
  context,
  page,
}) => {
  await openForm(context, page);
  await day(page, 0).click();
  await expect(waitingText(page)).toBeVisible();
  await page.getByRole("button", { name: "Submit request" }).click(); // no type, no reason
  await expect(page.locator('[data-slot="form-message"]').first()).toBeVisible();
  await expect(waitingText(page)).toHaveCount(0);
  await day(page, 3).click();
  await expectRange(page, 3, 3);
});

test("after Clear, retyping the same day is a complete leave, not a wait", async ({
  context,
  page,
}) => {
  await openForm(context, page);
  await day(page, 0).click(); // waiting on day 0
  await page.getByRole("button", { name: "Clear" }).click();
  await expect(start(page)).toHaveValue("");
  await start(page).fill(iso(0));
  await end(page).fill(iso(0));
  await expect(waitingText(page)).toHaveCount(0);
  await day(page, 3).click();
  await expectRange(page, 3, 3);
});

test("HR's own maximum reaches the calendar, and reads correctly for one day", async ({
  context,
  page,
}) => {
  const setMaximum = async (days: number) => {
    await signInAs(context, "hr_admin", USERS.carla);
    await page.goto("/settings");
    await page.getByLabel("Longest leave request (calendar days, 1–365)").fill(String(days));
    await page.getByRole("button", { name: "Save Longest leave request" }).click();
    await expect(page.getByText("Longest leave request saved").first()).toBeVisible();
  };
  await setMaximum(3);
  await openForm(context, page);
  await day(page, 0).click();
  await expect(page.getByText(/Latest end date: .* \(3 days at most\)/)).toBeVisible();
  await expect(day(page, 2)).toBeEnabled();
  await expect(day(page, 3)).toBeDisabled();

  await setMaximum(1);
  await openForm(context, page);
  await day(page, 0).click();
  await expect(page.getByText(/\(1 day at most\)/)).toBeVisible();
});

test("only a start typed: asks for the end, and never says one day can be submitted", async ({
  context,
  page,
}) => {
  await openForm(context, page);
  await start(page).fill(iso(0));
  const asksForEnd = page.getByText("Choose an end date.", { exact: false });
  await expect(asksForEnd).toBeVisible();
  await expect(page.getByText("submit for one day")).toHaveCount(0);
  await page.getByRole("button", { name: "Submit request" }).click(); // refused: no end date
  await expect(page.getByText("Enter a valid end date.")).toBeVisible();
  await expect(asksForEnd).toBeVisible(); // still waiting: the end really is missing
  await expect(page.getByText("submit for one day")).toHaveCount(0);
  await day(page, 3).click();
  await expectRange(page, 0, 3);
});

// ── TASK-077: unusual years, typed with the keyboard as a person would ──────────────
/** Types into a date box segment by segment (en-US: month, day, year). */
async function typeDate(page: Page, name: "startDate" | "endDate", monthDay: string, year: string) {
  await page.locator(`input[name="${name}"]`).focus();
  await page.keyboard.type(monthDay);
  await page.keyboard.type(year);
}
const crashed = (page: Page) => page.getByText("Something went wrong");
const reason = (page: Page) => page.getByLabel("Reason");

async function filledForm(context: Parameters<typeof signInAs>[0], page: Page) {
  await openForm(context, page);
  await page.locator('main button[role="combobox"]').click();
  await page.getByRole("option", { name: /Unpaid/ }).click();
  // The dropdown hands focus back a moment later; typing before that is stolen mid-date.
  await expect(page.locator('main button[role="combobox"]')).toBeFocused();
  await reason(page).fill("Family trip");
}
const expectKept = async (page: Page) => {
  await expect(crashed(page)).toHaveCount(0);
  await expect(reason(page)).toHaveValue("Family trip");
  await expect(page.locator('main button[role="combobox"]')).toContainText("Unpaid");
};

test("a five-digit year: no crash, a date message, nothing typed is lost", async ({
  context,
  page,
}) => {
  await filledForm(context, page);
  await typeDate(page, "startDate", "0301", "20271");
  await expect(start(page)).toHaveValue("20271-03-01"); // the whole year really was typed
  await reason(page).focus();
  await expect(page.getByText("Enter a valid start date.")).toBeVisible();
  await expectKept(page);
  await page.getByRole("button", { name: "Submit request" }).click();
  await expect(page.getByText("Request sent for approval")).toHaveCount(0);
  await expectKept(page);

  // Correcting it recovers completely.
  await start(page).fill(iso(0));
  await end(page).fill(iso(1));
  await expect(page.getByText("Enter a valid start date.")).toHaveCount(0);
  await page.getByRole("button", { name: "Submit request" }).click();
  await expect(page.getByText("Request sent for approval")).toBeVisible();
});

test("years outside 1900–2999 are refused on the page, and it stays responsive", async ({
  context,
  page,
}) => {
  await filledForm(context, page);
  await start(page).fill(iso(0));
  for (const value of ["9999-12-31", "3000-01-01"]) {
    await end(page).fill(value);
    await reason(page).focus();
    await expect(page.getByText("Enter a valid end date.")).toBeVisible();
    await expect(page.getByText(/at most \d+ days|days requested/)).toHaveCount(0);
  }
  const began = Date.now();
  await reason(page).pressSequentially(" with family"); // redraws on every key
  expect(Date.now() - began, "typing must not stall").toBeLessThan(4_000);
  await start(page).fill("1899-12-31");
  await reason(page).focus();
  await expect(page.getByText("Enter a valid start date.")).toBeVisible();
  await expect(crashed(page)).toHaveCount(0);
});

test("typing an ordinary date digit by digit shows no message on the way", async ({
  context,
  page,
}) => {
  await filledForm(context, page);
  await page.locator('input[name="startDate"]').focus();
  await page.keyboard.type("0308");
  const year = iso(0).slice(0, 4);
  for (const digit of year) {
    await page.keyboard.type(digit);
    await expect(page.getByText("Enter a valid start date.")).toHaveCount(0);
    await expect(crashed(page)).toHaveCount(0);
  }
  await expect(start(page)).toHaveValue(`${year}-03-08`);
});

test("retyping the year of a filled date shows no message until you leave it", async ({
  context,
  page,
}) => {
  await filledForm(context, page);
  await start(page).fill(iso(0));
  await end(page).fill(iso(1));
  await reason(page).focus(); // both boxes are now "touched"
  const message = page.getByText(/Enter a valid (start|end) date\./);
  for (const name of ["startDate", "endDate"] as const) {
    const box = page.locator(`input[name="${name}"]`);
    await box.focus();
    await page.keyboard.type("0309");
    for (const digit of iso(0).slice(0, 4)) {
      await page.keyboard.type(digit);
      await expect(message, `${name} after ${digit}`).toHaveCount(0);
      await expect(box).not.toHaveAttribute("aria-invalid", "true");
    }
    await reason(page).focus();
  }
  // Left half-typed, the message appears; Enter inside the box shows it too.
  await start(page).focus();
  await page.keyboard.type("0309");
  await page.keyboard.type("20");
  await expect(message).toHaveCount(0);
  await page.keyboard.press("Enter");
  await expect(page.getByText("Enter a valid start date.")).toBeVisible();
  await expect(page.getByText("Request sent for approval")).toHaveCount(0);
  await reason(page).focus();
  await expect(page.getByText("Enter a valid start date.")).toBeVisible();
});

test("a range of years is not counted day by day; the maximum message covers it", async ({
  context,
  page,
}) => {
  await filledForm(context, page);
  await start(page).fill(iso(0));
  await end(page).fill(`${Number(iso(0).slice(0, 4)) + 5}-03-01`);
  await reason(page).focus();
  await expect(page.getByText("A request can be at most 90 days.")).toBeVisible();
  await expect(page.getByText(/days? requested|no working days/)).toHaveCount(0);
});

test("the calendar never offers a day after 2999", async ({ context, page }) => {
  await filledForm(context, page);
  await start(page).fill("2999-12-30"); // typed start: waiting for the end
  const january = page.getByRole("button", { name: /\b5 January 3000/ });
  await expect(page.getByRole("grid", { name: "December 2999" })).toBeVisible(); // followed
  await next(page).click(); // one press (TASK-080)
  await expect(page.getByRole("grid", { name: "January 3000" })).toBeVisible();
  await expect(january).toBeDisabled();
  await end(page).fill("2999-12-31"); // complete: still no way past 2999
  await expect(january).toBeDisabled();
});

test("emptying part of a filled date shows no message while you are still in the box", async ({
  context,
  page,
}) => {
  await filledForm(context, page);
  await start(page).fill(iso(0));
  await end(page).fill(iso(1));
  await reason(page).focus();
  const message = page.getByText(/Enter a valid (start|end) date\./);
  for (const name of ["startDate", "endDate"] as const) {
    const box = page.locator(`input[name="${name}"]`);
    await box.focus();
    await page.keyboard.press("Backspace"); // the month segment is now empty
    await expect(box).toHaveValue("");
    await expect(message, name).toHaveCount(0);
    await page.keyboard.type("03"); // refill it
    await reason(page).focus();
  }
  await start(page).focus();
  await page.keyboard.press("Backspace");
  await reason(page).focus(); // left empty: now it says so
  await expect(page.getByText("Enter a valid start date.")).toBeVisible();
});

test("the End box's own picker never offers past 2999", async ({ context, page }) => {
  await filledForm(context, page);
  await start(page).fill("2999-12-30");
  await expect(end(page)).toHaveAttribute("max", "2999-12-31");
});

test("one click on a month arrow's icon moves the month right after typing a date (TASK-080)", async ({
  context,
  page,
}) => {
  await openForm(context, page);
  const grid = page.getByRole("grid");
  for (const arrow of ["Next", "Previous"]) {
    await start(page).fill(iso(arrow === "Next" ? 0 : 1)); // focus is in the date box
    const before = await grid.getAttribute("aria-label");
    const button = page.getByRole("button", { name: new RegExp(`Go to the ${arrow} Month`) });
    await button.locator("svg").click();
    await expect(grid).not.toHaveAttribute("aria-label", before!);
  }
});

test("TASK-071: a key, non-colour day cues, one month on a phone and two on a desktop", async ({
  context,
  page,
}) => {
  await openForm(context, page);
  await expect(page.getByRole("list", { name: "Calendar key" }).getByRole("listitem")).toHaveCount(
    5,
  );
  const hatched = day(page, 5).locator(".."); // Saturday's cell
  await expect(hatched).toHaveCSS("background-image", /repeating-linear-gradient/);
  await expect(page.getByRole("grid")).toHaveCount(1);
  await page.setViewportSize({ width: 320, height: 800 });
  await expectNoHorizontalOverflow(page);
  await page.setViewportSize({ width: 1100, height: 900 });
  await expect(page.getByRole("grid")).toHaveCount(2);
  // A day clicked in the second month stays there (the months don't jump).
  const second = page.getByRole("grid").nth(1);
  const name = await second.getAttribute("aria-label");
  await second.getByRole("button", { name: / 15 / }).click();
  await expect(second).toHaveAttribute("aria-label", name!);
});

test("TASK-071: arrow keys past the month's end keep focus on a visible day", async ({
  context,
  page,
}) => {
  await openForm(context, page);
  const last = new Date(Date.UTC(target.getUTCFullYear(), target.getUTCMonth() + 1, 0));
  const offset = (+last - +monday) / DAY_MS;
  await day(page, offset).focus();
  await page.keyboard.press("ArrowRight");
  await expect(day(page, offset + 1)).toBeFocused();
});
