import { describe, expect, it } from "vitest";
import { daysBefore } from "@/lib/data/dates";
import { phtMonthBounds, withinPhtDays } from "@/lib/time";

/** Philippine calendar-date semantics shared by the mock and (in SQL) `public.pht_date` (TASK-065). */
describe("business-rule dates", () => {
  it("daysBefore is plain calendar arithmetic across month and year ends", () => {
    expect(daysBefore("2027-01-02", 3)).toBe("2026-12-30");
    expect(daysBefore("2028-03-01", 1)).toBe("2028-02-29");
  });

  it("withinPhtDays is inclusive, open-ended and uses the Manila date", () => {
    const t = "2026-11-19T16:00:00.000Z"; // 00:00 on 20 Nov in Manila
    expect(withinPhtDays(t, "2026-11-20", "2026-11-20")).toBe(true);
    expect(withinPhtDays(t, undefined, "2026-11-19")).toBe(false);
    expect(withinPhtDays("2026-11-19T15:59:59.999Z", "2026-11-19", "2026-11-19")).toBe(true);
    expect(withinPhtDays(t)).toBe(true);
  });

  it("phtMonthBounds returns [start, next start) as UTC instants and rolls over the year", () => {
    expect(phtMonthBounds(new Date("2026-11-26T12:00:00Z"))).toEqual([
      "2026-10-31T16:00:00.000Z",
      "2026-11-30T16:00:00.000Z",
    ]);
    expect(phtMonthBounds(new Date("2026-12-31T15:59:59Z"))).toEqual([
      "2026-11-30T16:00:00.000Z",
      "2026-12-31T16:00:00.000Z",
    ]);
    // 16:00:00Z on the 31st is already January in Manila.
    expect(phtMonthBounds(new Date("2026-12-31T16:00:00Z"))).toEqual([
      "2026-12-31T16:00:00.000Z",
      "2027-01-31T16:00:00.000Z",
    ]);
  });
});
