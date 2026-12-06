import { describe, expect, it } from "vitest";
import { latestEndFor, nextRange, type RangeState } from "@/lib/calendar/range-selection";

/**
 * TASK-068 — the leave date picker's click rules (approved by the Product Owner), as one pure
 * function: first click = start; a later click completes; an earlier click while waiting becomes
 * the new start; any click on a complete range starts a new selection.
 */
const none: RangeState = { start: "", end: "", waiting: false };
const waiting = (start: string): RangeState => ({ start, end: start, waiting: true });
const complete = (start: string, end: string): RangeState => ({ start, end, waiting: false });

describe("click rules", () => {
  it("nothing selected: the click is start and end, waiting for the end", () => {
    expect(nextRange(none, "2027-03-08")).toEqual(waiting("2027-03-08"));
  });

  it("waiting: a later day completes the range", () => {
    expect(nextRange(waiting("2027-03-08"), "2027-03-12")).toEqual(
      complete("2027-03-08", "2027-03-12"),
    );
  });

  it("waiting: the same day completes a one-day leave", () => {
    expect(nextRange(waiting("2027-03-08"), "2027-03-08")).toEqual(
      complete("2027-03-08", "2027-03-08"),
    );
  });

  it("waiting: an earlier day becomes the new start, still waiting", () => {
    expect(nextRange(waiting("2027-03-08"), "2027-03-03")).toEqual(waiting("2027-03-03"));
  });

  it.each(["2027-03-01", "2027-03-08", "2027-03-10", "2027-03-12", "2027-03-22"])(
    "complete range: a click on %s starts a new selection (before, on, inside, after)",
    (day) => {
      expect(nextRange(complete("2027-03-08", "2027-03-12"), day)).toEqual(waiting(day));
    },
  );

  it("a start typed with no end: on or after it completes, before it starts again", () => {
    const typed: RangeState = { start: "2027-03-08", end: "", waiting: true };
    expect(nextRange(typed, "2027-03-10")).toEqual(complete("2027-03-08", "2027-03-10"));
    expect(nextRange(typed, "2027-03-08")).toEqual(complete("2027-03-08", "2027-03-08"));
    expect(nextRange(typed, "2027-03-01")).toEqual(waiting("2027-03-01"));
  });

  it("only an end typed: the click is a new selection", () => {
    expect(nextRange({ start: "", end: "2027-03-12", waiting: false }, "2027-03-20")).toEqual(
      waiting("2027-03-20"),
    );
  });

  it("compares calendar dates across month and year ends", () => {
    expect(nextRange(waiting("2027-12-30"), "2028-01-03")).toEqual(
      complete("2027-12-30", "2028-01-03"),
    );
    expect(nextRange(waiting("2027-03-01"), "2027-02-26")).toEqual(waiting("2027-02-26"));
  });
});

describe("latest end date (calendar days, inclusive)", () => {
  it("90 days: day 90 is the latest, so day 91 is not selectable", () => {
    expect(latestEndFor("2027-03-08", 90)).toBe("2027-06-05");
  });

  it("follows HR's setting", () => {
    expect(latestEndFor("2027-03-08", 1)).toBe("2027-03-08");
    expect(latestEndFor("2027-03-08", 14)).toBe("2027-03-21");
  });

  it("crosses a year end and a leap day", () => {
    expect(latestEndFor("2027-12-20", 30)).toBe("2028-01-18");
    expect(latestEndFor("2028-02-28", 3)).toBe("2028-03-01");
  });
});
