import { expect, signInAs, test, USERS } from "./helpers";

/**
 * TASK-049 (D1) — every timestamp is shown in Philippine Time, labelled "PHT", whatever zone the
 * BROWSER is in (stored values are UTC), and never causes a hydration mismatch. Checked on the
 * audit report, which is rendered on the server and again in the browser. Seeded events:
 * Lena's request was submitted at 06:55Z (2:55 PM PHT) and approved at 08:10Z (4:10 PM PHT);
 * Sam's was submitted at 08:30Z on Nov 21 (4:30 PM PHT).
 */
for (const timezoneId of ["UTC", "America/Los_Angeles", "Pacific/Auckland"]) {
  test.describe(`browser time zone ${timezoneId}`, () => {
    test.use({ timezoneId });

    test("the audit report shows PHT, never UTC or the browser's zone, with no hydration error", async ({
      context,
      page,
    }) => {
      const problems: string[] = [];
      page.on("pageerror", (e) => problems.push(e.message));
      page.on("console", (m) => {
        if (m.type() === "error") problems.push(m.text());
      });
      await signInAs(context, "hr_admin", USERS.carla);
      await page.goto("/audit");
      await expect(page.getByRole("heading", { name: "Audit report", level: 1 })).toBeVisible();

      for (const shown of [
        "Nov 19, 2026, 2:55 PM PHT",
        "Nov 19, 2026, 4:10 PM PHT",
        "Nov 21, 2026, 4:30 PM PHT",
      ]) {
        await expect(page.getByText(shown).first()).toBeAttached();
      }
      const text = await page.locator("main").innerText();
      expect(text).not.toMatch(/\d{1,2}:\d{2}\s?[AP]M\s?(UTC|GMT)/);
      expect(text).not.toMatch(/GMT[+-]\d/);
      expect(problems.filter((p) => /hydrat|#41[8-9]|#42[0-5]|did not match/i.test(p))).toEqual([]);
    });
  });
}

test("date-only values are untouched: a leave range reads as the dates written", async ({
  context,
  page,
}) => {
  await signInAs(context, "hr_admin", USERS.carla);
  await page.goto("/audit");
  // Ana's seeded request is Dec 21 – 31, 2026 (date-only): no time, no zone, no shift.
  await expect(page.getByText("Dec 21 – 31, 2026").first()).toBeAttached();
});
