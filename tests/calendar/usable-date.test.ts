import { describe, expect, it } from "vitest";
import { latestEndFor } from "@/lib/calendar/range-selection";
import { isTooLongToCount, usableDate } from "@/lib/calendar/usable-date";

/**
 * TASK-077 — which dates the request page computes with. A display guard only: the server's
 * validation is unchanged. Unusable = "" (as if not filled in), never a throw.
 */
describe("usableDate", () => {
  it.each(["1900-01-01", "2027-03-01", "2028-02-29", "2999-12-31"])("%s is usable", (v) => {
    expect(usableDate(v)).toBe(v);
  });

  it.each([
    "",
    "1899-12-31",
    "3000-01-01",
    "0001-03-01",
    "0202-03-01", // a year half typed
    "9999-12-31",
    "20271-03-01",
    "275760-09-13",
    "+010000-01-01",
    "2027-02-31",
    "2027-13-01",
    "2027-3-1",
    "soon",
  ])("%j is not", (v) => {
    expect(usableDate(v)).toBe("");
  });
});

describe("a range too long to count", () => {
  it("counts up to 1,100 calendar days, not beyond", () => {
    expect(isTooLongToCount("2027-01-01", "2030-01-04")).toBe(false); // day 1100
    expect(isTooLongToCount("2027-01-01", "2030-01-05")).toBe(true);
    expect(isTooLongToCount("1900-01-01", "2999-12-31")).toBe(true);
  });
});

describe("latestEndFor never returns something that isn't a date", () => {
  it("is empty past the last four-digit year", () => {
    expect(latestEndFor("9999-12-31", 90)).toBe("");
    expect(latestEndFor("20271-03-01", 90)).toBe("");
    expect(latestEndFor("2027-03-08", 90)).toBe("2027-06-05");
    expect(latestEndFor("2999-12-30", 90)).toBe("2999-12-31"); // the last day the page accepts
  });
});
