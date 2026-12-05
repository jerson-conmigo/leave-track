import { describe, expect, it } from "vitest";
import { businessDays } from "@/lib/calendar/business-days";
import { dayButtonLabel, dayKind, isoToLocalDate, localDateToIso } from "@/lib/calendar/day-kind";

/** TASK-060 (TASK-061 AC2/AC3, moved) — the calendar's day classification and labels. */
describe("dayKind", () => {
  const holidays = new Set(["2027-03-10"]);

  it("weekend, holiday or working day — the same rule as businessDays", () => {
    expect(dayKind("2027-03-13", holidays)).toBe("weekend");
    expect(dayKind("2027-03-10", holidays)).toBe("holiday");
    expect(dayKind("2027-03-09", holidays)).toBe("working");
    const week = ["08", "09", "10", "11", "12", "13", "14"].map((d) => `2027-03-${d}`);
    expect(week.filter((d) => dayKind(d, holidays) === "working")).toHaveLength(
      businessDays("2027-03-08", "2027-03-14", holidays),
    );
  });

  it("the accessible name keeps the visible day number as a word and says what isn't counted", () => {
    const sat = isoToLocalDate("2027-03-13");
    expect(dayButtonLabel(sat, "weekend", { selected: true })).toBe(
      "Saturday 13 March 2027, selected, weekend, not counted as a leave day",
    );
    expect(dayButtonLabel(isoToLocalDate("2027-03-10"), "holiday", { today: true })).toBe(
      "Today, Wednesday 10 March 2027, holiday, not counted as a leave day",
    );
    expect(dayButtonLabel(isoToLocalDate("2027-03-09"), "working", {})).toBe(
      "Tuesday 9 March 2027",
    );
  });

  it("local dates round-trip without time-zone drift", () => {
    for (const iso of ["2027-01-01", "2027-03-14", "2028-02-29", "2027-12-31"]) {
      expect(localDateToIso(isoToLocalDate(iso))).toBe(iso);
    }
  });
});

/** TASK-061 (AC1) — a holiday's name and type are part of its day's accessible name. */
describe("dayButtonLabel with a holiday", () => {
  const holidays = new Map([
    ["2027-03-10", { date: "2027-03-10", name: "Founders' Day", kind: "company" as const }],
    ["2027-03-13", { date: "2027-03-13", name: "Saturday Feast", kind: "regular" as const }],
  ]);

  it("names the holiday and its type, still saying it isn't counted", () => {
    const wed = isoToLocalDate("2027-03-10");
    expect(
      dayButtonLabel(wed, dayKind("2027-03-10", holidays), {}, holidays.get("2027-03-10")),
    ).toBe(
      "Wednesday 10 March 2027, holiday: Founders' Day (Company holiday), not counted as a leave day",
    );
  });

  it("a holiday on a weekend reads as a weekend (weekend wins; not counted either way)", () => {
    const sat = isoToLocalDate("2027-03-13");
    expect(dayKind("2027-03-13", holidays)).toBe("weekend");
    expect(dayButtonLabel(sat, "weekend", {}, holidays.get("2027-03-13"))).toBe(
      "Saturday 13 March 2027, weekend, not counted as a leave day",
    );
  });
});
