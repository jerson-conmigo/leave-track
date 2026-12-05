import { describe, expect, it } from "vitest";
import { filterHash } from "@/lib/pagination/cursor";
import { ListPagingQuerySchema } from "@/lib/validation/api";
import {
  filterRecord,
  parseAuditParams,
  parseMyRequestParams,
  parseQueueParams,
} from "@/lib/validation/list-filters";

/**
 * TASK-050 (phase 1) — URL parameters of the filtered lists. Structured filters only (no free
 * text); unusable values are dropped, never an error, never a wider result.
 */
const EMP = "00000000-0000-4000-8000-000000000101";
const TYPE = "10000000-0000-4000-8000-000000000001";

describe("My requests", () => {
  it("combines status, type and a leave-date range, with its cursor", () => {
    expect(
      parseMyRequestParams({
        status: "approved",
        type: TYPE,
        from: "2026-12-01",
        to: "2026-12-31",
        cursor: "abc",
      }),
    ).toEqual({
      filter: { status: "approved", leaveTypeId: TYPE, from: "2026-12-01", to: "2026-12-31" },
      rangeError: false,
      cursor: "abc",
      pageSize: 10,
    });
  });

  it("an untouched GET form (every field empty) filters nothing", () => {
    expect(parseMyRequestParams({ status: "", type: "", from: "", to: "" })).toEqual({
      filter: {},
      rangeError: false,
      cursor: undefined,
      pageSize: 10,
    });
  });

  it("drops what it can't use and ignores unknown parameters (no free-text search)", () => {
    const out = parseMyRequestParams({
      status: "deleted",
      type: "Vacation",
      from: "2026-02-31",
      to: "soon",
      q: "holiday",
      reason: "family",
      person: EMP, // not a My-requests filter
    });
    expect(out.filter).toEqual({});
  });

  it("takes the first of repeated values", () => {
    expect(parseMyRequestParams({ status: ["pending", "approved"] }).filter).toEqual({
      status: "pending",
    });
  });
});

describe("Approvals (pending only)", () => {
  it("person, type and dates — and no way to ask for another status", () => {
    const out = parseQueueParams({
      person: EMP,
      type: TYPE,
      from: "2026-12-01",
      to: "2026-12-05",
      status: "approved",
    });
    expect(out.filter).toEqual({
      employeeId: EMP,
      leaveTypeId: TYPE,
      from: "2026-12-01",
      to: "2026-12-05",
    });
    expect(out.filter).not.toHaveProperty("status");
  });
});

describe("Audit", () => {
  const out = parseAuditParams({
    employee: EMP,
    type: TYPE,
    action: "approved",
    from: "2026-12-01",
    cursor: "events-cursor",
    rcursor: "resolution-cursor",
  });

  it("the event log takes Action; resolution events share employee, type and dates only", () => {
    expect(out.events.filter).toEqual({
      employeeId: EMP,
      leaveTypeId: TYPE,
      action: "approved",
      from: "2026-12-01",
    });
    expect(out.resolutions.filter).toEqual({
      employeeId: EMP,
      leaveTypeId: TYPE,
      from: "2026-12-01",
    });
  });

  it("each list has its own cursor", () => {
    expect(out.events.cursor).toBe("events-cursor");
    expect(out.resolutions.cursor).toBe("resolution-cursor");
  });

  it.each(["submitted", "approved", "rejected", "cancelled"])("Action %s is accepted", (action) => {
    expect(parseAuditParams({ action }).events.filter.action).toBe(action);
  });

  it("any other action, and the old 'all' employee value, are dropped", () => {
    const bad = parseAuditParams({ employee: "all", action: "deleted" });
    expect(bad.events.filter).toEqual({});
    expect(bad.resolutions.filter).toEqual({});
  });
});

describe("date ranges and filter identity", () => {
  it("From after To is reported (the page shows a message and queries nothing)", () => {
    const f = { from: "2026-12-10", to: "2026-12-01" };
    expect(parseMyRequestParams(f).rangeError).toBe(true);
    expect(parseQueueParams(f).rangeError).toBe(true);
    expect(parseAuditParams(f).events.rangeError).toBe(true);
    expect(parseAuditParams(f).resolutions.rangeError).toBe(true);
    expect(parseMyRequestParams({ from: "2026-12-01", to: "2026-12-01" }).rangeError).toBe(false);
    expect(parseMyRequestParams({ from: "2026-12-10" }).rangeError).toBe(false);
  });

  it("the same choices hash the same however they were typed; a change hashes differently", () => {
    const a = parseQueueParams({ type: TYPE, person: EMP, from: "", junk: "1" }).filter;
    const b = parseQueueParams({ person: EMP, type: TYPE }).filter;
    expect(filterHash(filterRecord(a))).toBe(filterHash(filterRecord(b)));
    const c = parseQueueParams({ person: EMP }).filter;
    expect(filterHash(filterRecord(c))).not.toBe(filterHash(filterRecord(b)));
  });
});

describe("records per page", () => {
  it.each(["5", "10", "20", "100"])("%s is accepted", (per) => {
    expect(parseMyRequestParams({ per }).pageSize).toBe(Number(per));
    expect(parseQueueParams({ per }).pageSize).toBe(Number(per));
  });

  it.each([undefined, "", "0", "1", "50", "101", "5.0", "ten", "-5"])(
    "%s falls back to 10",
    (per) => expect(parseQueueParams({ per }).pageSize).toBe(10),
  );

  it("the two audit lists have their own size, and it is not a filter", () => {
    const out = parseAuditParams({ per: "5", rper: "100" });
    expect(out.events.pageSize).toBe(5);
    expect(out.resolutions.pageSize).toBe(100);
    expect(out.events.filter).toEqual({});
    expect(out.resolutions.filter).toEqual({});
  });
});

describe("year 0000 (valid ISO text, but no such date in Postgres)", () => {
  it("is dropped by every page filter, so it can't reach a query", () => {
    const raw = { from: "0000-01-01", to: "0000-12-31" };
    expect(parseMyRequestParams(raw).filter).toEqual({});
    expect(parseQueueParams(raw).filter).toEqual({});
    expect(parseAuditParams(raw).events.filter).toEqual({});
    expect(parseMyRequestParams({ from: "0001-01-01" }).filter).toEqual({ from: "0001-01-01" });
  });

  it.each(["from", "to"])("the API refuses it in `%s` (400, not 500)", (key) => {
    expect(ListPagingQuerySchema.safeParse({ [key]: "0000-01-01" }).success).toBe(false);
    expect(ListPagingQuerySchema.safeParse({ [key]: "0001-01-01" }).success).toBe(true);
  });
});
