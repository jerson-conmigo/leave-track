import { describe, expect, it } from "vitest";
import { currentPeriod, monthsToAccrue } from "@/lib/accrual/periods";

describe("accrual periods (Philippine months, TASK-065)", () => {
  it("currentPeriod is the first of the Philippine month", () => {
    expect(currentPeriod(new Date("2026-12-31T15:59:59Z"))).toBe("2026-12-01");
    // 16:00:00Z on the 31st is 00:00 on 1 Jan in Manila: the month turns there, not at 08:00 PHT.
    expect(currentPeriod(new Date("2026-12-31T16:00:00Z"))).toBe("2027-01-01");
    expect(currentPeriod(new Date("2026-11-30T16:00:00Z"))).toBe("2026-12-01");
    expect(currentPeriod(new Date("2027-01-01T05:00:00+13:00"))).toBe("2027-01-01"); // = 16:00Z, 00:00 PHT
  });

  it("no run yet → only the current month", () => {
    expect(monthsToAccrue(null, "2026-12-01", 12)).toEqual({ periods: ["2026-12-01"] });
  });

  it("already accrued this month (or a later one) → nothing; never a future month", () => {
    expect(monthsToAccrue("2026-12-01", "2026-12-01", 12)).toEqual({ periods: [] });
    expect(monthsToAccrue("2027-03-01", "2026-12-01", 12)).toEqual({ periods: [] });
  });

  it("missed months are returned oldest first, across a year boundary", () => {
    expect(monthsToAccrue("2026-11-01", "2027-02-01", 12)).toEqual({
      periods: ["2026-12-01", "2027-01-01", "2027-02-01"],
    });
  });

  it("refuses a gap larger than the cap, reporting how many months are missing", () => {
    expect(monthsToAccrue("2026-11-01", "2027-11-01", 12)).toEqual({
      periods: Array.from({ length: 12 }, (_, i) => {
        const d = new Date(Date.UTC(2026, 11 + i, 1));
        return d.toISOString().slice(0, 10);
      }),
    });
    expect(monthsToAccrue("2026-11-01", "2027-12-01", 12)).toEqual({ tooFarBehind: 13 });
    expect(monthsToAccrue("2026-11-01", "2028-01-01", 12)).toEqual({ tooFarBehind: 14 });
  });
});
