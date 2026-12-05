import { describe, expect, it } from "vitest";
import { businessDays, isWeekend } from "@/lib/calendar/business-days";
import { calendarDays } from "@/lib/format";

/**
 * TASK-038 (D9) — THE rule: Monday–Friday minus live holidays (Philippine national — regular or
 * special non-working — and company; one region). Calendar dates chosen by weekday on purpose.
 */
const none: string[] = [];

describe("businessDays", () => {
  it("weekends are never counted", () => {
    expect(businessDays("2027-03-01", "2027-03-07", none)).toBe(5); // Mon–Sun
    expect(businessDays("2027-03-06", "2027-03-07", none)).toBe(0); // Sat–Sun only
    expect(businessDays("2027-03-05", "2027-03-08", none)).toBe(2); // Fri–Mon
    expect([isWeekend("2027-03-06"), isWeekend("2027-03-07"), isWeekend("2027-03-08")]).toEqual([
      true,
      true,
      false,
    ]);
  });

  it("Philippine regular and special non-working holidays and company holidays are excluded alike", () => {
    // Week of Mon 2027-04-05: a regular holiday (Fri 04-09), a special one (Wed 04-07)
    // and a company holiday (Mon 04-05) — the rule treats every LIVE holiday the same way.
    expect(businessDays("2027-04-05", "2027-04-09", ["2027-04-09"])).toBe(4);
    expect(businessDays("2027-04-05", "2027-04-09", ["2027-04-09", "2027-04-07"])).toBe(3);
    expect(
      businessDays("2027-04-05", "2027-04-09", ["2027-04-09", "2027-04-07", "2027-04-05"]),
    ).toBe(2);
  });

  it("consecutive holidays, and a holiday on a weekend changes nothing", () => {
    expect(
      businessDays("2026-12-21", "2027-01-01", [
        "2026-12-24",
        "2026-12-25",
        "2026-12-30",
        "2026-12-31",
        "2027-01-01",
      ]),
    ).toBe(5);
    expect(businessDays("2027-03-01", "2027-03-07", ["2027-03-06"])).toBe(5); // Saturday holiday
  });

  it("cross-month and cross-year ranges", () => {
    expect(businessDays("2027-04-28", "2027-05-04", none)).toBe(5); // Wed → Tue
    expect(businessDays("2026-12-28", "2027-01-05", ["2027-01-01"])).toBe(6); // Mon → Tue, NY off
  });

  it("leap years: Feb 29 is a normal weekday when it exists", () => {
    expect(businessDays("2028-02-28", "2028-03-01", none)).toBe(3); // Mon, Tue 29th, Wed
    expect(businessDays("2027-02-26", "2027-03-01", none)).toBe(2); // Fri, (Sat, Sun), Mon
    expect(calendarDays("2028-02-28", "2028-03-01")).toBe(3);
  });

  it("only working days in the range count; an empty or reversed range is 0; single days", () => {
    expect(businessDays("2027-03-03", "2027-03-03", none)).toBe(1);
    expect(businessDays("2027-03-03", "2027-03-03", ["2027-03-03"])).toBe(0);
    expect(businessDays("2027-03-05", "2027-03-01", none)).toBe(0);
  });

  it("never exceeds the calendar span (the database's business-days bound)", () => {
    for (const [a, b] of [
      ["2027-01-01", "2027-03-31"],
      ["2027-06-07", "2027-06-11"],
      ["2028-02-01", "2028-02-29"],
    ] as const) {
      expect(businessDays(a, b, none)).toBeLessThanOrEqual(calendarDays(a, b));
    }
  });
});
