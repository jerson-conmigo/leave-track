import { describe, expect, it } from "vitest";
import { classifyWorkDate } from "@/lib/calendar/classify";

/** TASK-038 Phase B (D-9) — the day type of a work date, from the weekday + the live holiday. */
describe("classifyWorkDate", () => {
  it("Saturday and Sunday are rest days; an ordinary weekday is null (no work request)", () => {
    expect(classifyWorkDate("2027-03-06", null)).toBe("rest_day"); // Sat
    expect(classifyWorkDate("2027-03-07", null)).toBe("rest_day"); // Sun
    expect(classifyWorkDate("2027-03-03", null)).toBeNull(); // Wed
  });

  it("each holiday kind on a weekday", () => {
    expect(classifyWorkDate("2027-03-03", { kind: "regular" })).toBe("regular_holiday");
    expect(classifyWorkDate("2027-03-03", { kind: "special_non_working" })).toBe(
      "special_non_working_holiday",
    );
    expect(classifyWorkDate("2027-03-03", { kind: "company" })).toBe("company_holiday");
  });

  it("a rest day that is also a holiday gets the combined classification", () => {
    expect(classifyWorkDate("2027-03-06", { kind: "regular" })).toBe("rest_day_regular_holiday");
    expect(classifyWorkDate("2027-03-07", { kind: "special_non_working" })).toBe(
      "rest_day_special_holiday",
    );
    expect(classifyWorkDate("2027-03-06", { kind: "company" })).toBe("rest_day_company_holiday");
  });
});
