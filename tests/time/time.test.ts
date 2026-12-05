import { afterEach, describe, expect, it } from "vitest";
import { formatDate, formatDateRange, formatDateTime, formatTimestampDate } from "@/lib/format";
import {
  APP_TIME_ZONE,
  formatPhtDate,
  formatPhtDateTime,
  phtDateOf,
  phtMonthOf,
  phtToday,
} from "@/lib/time";

/**
 * TASK-049 (D1, D3) — timestamps are stored in UTC and shown in Philippine Time (Asia/Manila,
 * UTC+8) with the label "PHT"; date-only values are calendar dates and never move.
 */
describe("UTC → PHT conversion", () => {
  it("the display zone is Asia/Manila", () => {
    expect(APP_TIME_ZONE).toBe("Asia/Manila");
  });

  it.each([
    ["2026-11-18T09:12:00.000Z", "Nov 18, 2026, 5:12 PM PHT"],
    ["2026-12-02T00:00:00Z", "Dec 2, 2026, 8:00 AM PHT"],
    ["2026-12-02T04:30:00Z", "Dec 2, 2026, 12:30 PM PHT"],
    ["2026-07-04T23:59:00Z", "Jul 5, 2026, 7:59 AM PHT"], // no DST in the Philippines, in any month
  ])("formatPhtDateTime(%s) = %s", (iso, expected) => {
    expect(formatPhtDateTime(iso)).toBe(expected);
    expect(formatDateTime(iso)).toBe(expected); // the shared formatter delegates
  });

  it("an offset input is converted by its instant, not its wall clock", () => {
    // 23:30 in UTC−5 on Dec 2 is 04:30Z on Dec 3 = 12:30 PM PHT on Dec 3.
    expect(formatPhtDateTime("2026-12-02T23:30:00-05:00")).toBe("Dec 3, 2026, 12:30 PM PHT");
    expect(formatPhtDateTime("2026-12-02T08:00:00+08:00")).toBe("Dec 2, 2026, 8:00 AM PHT");
  });

  it("the label is PHT — never Intl's GMT+8 or UTC", () => {
    const out = formatPhtDateTime("2026-12-02T01:00:00Z");
    expect(out.endsWith(" PHT")).toBe(true);
    expect(out).not.toMatch(/GMT|UTC/);
  });

  it("uses only plain spaces (server and client text identical)", () => {
    expect(formatPhtDateTime("2026-12-02T13:05:00Z")).not.toMatch(/[   -   　]/);
  });

  it("a bad timestamp is an error, not 'Invalid Date' on a page", () => {
    expect(() => formatPhtDateTime("not a date")).toThrow(RangeError);
    expect(() => phtDateOf("")).toThrow(RangeError);
  });
});

describe("the Philippine DATE of a timestamp (submitted-on, respond-by, as-of)", () => {
  it.each([
    ["2026-12-02T15:59:59Z", "Dec 2, 2026"],
    ["2026-12-02T16:00:00Z", "Dec 3, 2026"], // already the next day in Manila
    ["2026-12-31T16:00:00Z", "Jan 1, 2027"], // New Year arrives at 16:00 UTC
    ["2026-11-30T20:00:00Z", "Dec 1, 2026"], // month transition
    ["2028-02-28T16:00:00Z", "Feb 29, 2028"], // leap day
  ])("formatPhtDate(%s) = %s", (iso, expected) => {
    expect(formatPhtDate(iso)).toBe(expected);
    expect(formatTimestampDate(iso)).toBe(expected); // the shared formatter delegates
  });

  it("is NOT the UTC date: formatDate on a timestamp would read the earlier day", () => {
    expect(formatDate("2026-12-02T20:00:00Z")).toBe("Dec 2, 2026"); // date-only reading: UTC date
    expect(formatPhtDate("2026-12-02T20:00:00Z")).toBe("Dec 3, 2026"); // 4 AM on 3 Dec in Manila
  });
});

describe("midnight boundaries and crossing into the next Philippine day", () => {
  it("15:59:59Z is still today in PHT; 16:00:00Z is the next day (the 08:00-offset boundary)", () => {
    expect(phtDateOf("2026-12-02T15:59:59Z")).toBe("2026-12-02");
    expect(phtDateOf("2026-12-02T15:59:59.999Z")).toBe("2026-12-02");
    expect(phtDateOf("2026-12-02T16:00:00Z")).toBe("2026-12-03");
    expect(formatPhtDateTime("2026-12-02T15:59:59Z")).toBe("Dec 2, 2026, 11:59 PM PHT");
    expect(formatPhtDateTime("2026-12-02T16:00:00Z")).toBe("Dec 3, 2026, 12:00 AM PHT");
  });

  it("00:00 UTC is already 08:00 the same day in PHT", () => {
    expect(phtDateOf("2026-12-02T00:00:00Z")).toBe("2026-12-02");
  });

  it("local midnight in PHT (+08:00) is the same PHT date", () => {
    expect(phtDateOf("2026-12-02T00:00:00+08:00")).toBe("2026-12-02");
    expect(phtDateOf("2026-12-01T23:59:59+08:00")).toBe("2026-12-01");
  });

  it("phtToday and phtMonthOf follow the Philippine date", () => {
    expect(phtToday(new Date("2026-12-02T15:59:59Z"))).toBe("2026-12-02");
    expect(phtToday(new Date("2026-12-02T16:00:00Z"))).toBe("2026-12-03");
    expect(phtMonthOf(new Date("2026-12-02T10:00:00Z"))).toBe("2026-12");
  });
});

describe("month and year transitions", () => {
  it("the last evening UTC of a month is already the next month in PHT", () => {
    expect(phtDateOf("2026-11-30T15:59:59Z")).toBe("2026-11-30");
    expect(phtDateOf("2026-11-30T16:00:00Z")).toBe("2026-12-01");
    expect(phtMonthOf(new Date("2026-11-30T16:00:00Z"))).toBe("2026-12");
    expect(phtMonthOf(new Date("2026-11-30T15:59:59Z"))).toBe("2026-11");
  });

  it("New Year: Dec 31 16:00Z is Jan 1 in PHT", () => {
    expect(phtDateOf("2026-12-31T15:59:59Z")).toBe("2026-12-31");
    expect(phtDateOf("2026-12-31T16:00:00Z")).toBe("2027-01-01");
    expect(phtMonthOf(new Date("2026-12-31T16:00:00Z"))).toBe("2027-01");
    expect(formatPhtDateTime("2026-12-31T16:30:00Z")).toBe("Jan 1, 2027, 12:30 AM PHT");
  });

  it("leap day and the 28/29 February boundary", () => {
    expect(phtDateOf("2028-02-28T16:00:00Z")).toBe("2028-02-29"); // 2028 is a leap year
    expect(phtDateOf("2028-02-29T16:00:00Z")).toBe("2028-03-01");
    expect(phtDateOf("2027-02-28T16:00:00Z")).toBe("2027-03-01"); // 2027 is not
  });
});

describe("date-only values are calendar dates — never converted", () => {
  it("formatDate and formatDateRange show the date as written", () => {
    expect(formatDate("2026-12-02")).toBe("Dec 2, 2026");
    expect(formatDate("2026-01-01")).toBe("Jan 1, 2026");
    expect(formatDateRange("2026-12-21", "2026-12-31")).toBe("Dec 21 – 31, 2026");
  });

  it("a date-only string is not treated as an instant by the PHT helpers' callers", () => {
    // phtDateOf on a date-only string means "midnight UTC that day" = 08:00 PHT the same day:
    // it must never shift a leave date. The calendar never passes date-only values here.
    expect(phtDateOf("2026-12-02")).toBe("2026-12-02");
  });
});

describe("the host machine's time zone changes nothing", () => {
  const original = process.env.TZ;
  afterEach(() => {
    if (original === undefined) delete process.env.TZ;
    else process.env.TZ = original;
  });

  it.each(["UTC", "America/Los_Angeles", "Pacific/Auckland", "Asia/Manila", "Europe/London"])(
    "TZ=%s",
    (tz) => {
      process.env.TZ = tz;
      expect(formatDateTime("2026-12-02T16:00:00Z")).toBe("Dec 3, 2026, 12:00 AM PHT");
      expect(formatDateTime("2026-11-18T09:12:00Z")).toBe("Nov 18, 2026, 5:12 PM PHT");
      expect(phtDateOf("2026-12-31T16:00:00Z")).toBe("2027-01-01");
      expect(phtToday(new Date("2026-12-02T15:59:59Z"))).toBe("2026-12-02");
      expect(formatDate("2026-12-02")).toBe("Dec 2, 2026");
      expect(formatDateRange("2026-12-21", "2026-12-31")).toBe("Dec 21 – 31, 2026");
      expect(formatPhtDate("2026-12-02T16:00:00Z")).toBe("Dec 3, 2026");
    },
  );
});
