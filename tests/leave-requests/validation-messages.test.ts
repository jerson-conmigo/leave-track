import { describe, expect, it } from "vitest";
import { leaveRequestSchema } from "@/lib/validation/leave-request";

/**
 * TASK-076 — date messages only say what the dates establish: no "at most N days" and no "end
 * before start" while a date is missing or unusable. What is accepted or rejected is unchanged.
 */
const base = { leaveTypeId: "10000000-0000-4000-8000-000000000001", reason: "Family trip" };
const messages = (startDate: string, endDate: string, maxDays = 90) => {
  const r = leaveRequestSchema(maxDays).safeParse({ ...base, startDate, endDate });
  return r.success ? [] : r.error.issues.map((i) => i.message);
};

describe("a missing or unusable date", () => {
  it.each([
    ["", "2027-03-14", ["Enter a valid start date."]],
    ["soon", "2027-03-14", ["Enter a valid start date."]],
    ["2027-03-01", "", ["Enter a valid end date."]],
    ["2027-03-01", "2027-02-31", ["Enter a valid end date."]],
    ["", "", ["Enter a valid start date.", "Enter a valid end date."]],
  ])("start %j, end %j", (start, end, expected) => {
    expect(messages(start, end)).toEqual(expected);
  });
});

describe("two real dates: the rules are as before", () => {
  it("end before start", () => {
    expect(messages("2027-03-10", "2027-03-01")).toEqual([
      "End date can't be before the start date.",
    ]);
  });

  it("the maximum, in calendar days and HR's setting", () => {
    expect(messages("2027-03-08", "2027-06-05")).toEqual([]); // day 90
    expect(messages("2027-03-08", "2027-06-06")).toEqual(["A request can be at most 90 days."]);
    expect(messages("2027-03-08", "2027-03-22", 14)).toEqual(["A request can be at most 14 days."]);
  });
});
