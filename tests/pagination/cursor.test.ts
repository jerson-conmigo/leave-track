import { describe, expect, it } from "vitest";
import {
  CURSOR_KINDS,
  decodeCursor,
  encodeCursor,
  filterHash,
  isCursorTimestamp,
  MAX_CURSOR_LENGTH,
  toCursorTimestamp,
} from "@/lib/pagination/cursor";
import { MAX_API_LIMIT, PAGE_SIZE, toPage } from "@/lib/pagination/page";

/**
 * TASK-050 (phase 1) — cursors keep the database's MICROSECONDS, belong to one list and one set
 * of filters, and anything else — malformed, hostile, stale — is simply "not a cursor" (null),
 * never an error and never a wider result.
 */
const ID = "30000000-0000-4000-8000-000000000001";
const T = "2026-12-02T08:15:30.123456Z";
const FILTERS = { employeeId: "00000000-0000-4000-8000-000000000101", from: "2026-11-01" };
const good = encodeCursor("audit", FILTERS, { t: T, i: ID });
const b64 = (value: unknown) =>
  Buffer.from(typeof value === "string" ? value : JSON.stringify(value)).toString("base64url");
const body = { v: 1, k: "audit", f: filterHash(FILTERS), t: T, i: ID };

describe("round trip", () => {
  it("gives back exactly the position, microseconds and all, for every list", () => {
    for (const kind of CURSOR_KINDS) {
      const c = encodeCursor(kind, FILTERS, { t: T, i: ID });
      expect(decodeCursor(c, kind, FILTERS)).toEqual({ t: T, i: ID });
    }
  });

  it("two timestamps a microsecond apart stay different", () => {
    const a = encodeCursor("mine", {}, { t: "2026-12-02T08:15:30.000001Z", i: ID });
    const b = encodeCursor("mine", {}, { t: "2026-12-02T08:15:30.000002Z", i: ID });
    expect(a).not.toBe(b);
    expect(decodeCursor(a, "mine", {})!.t).toBe("2026-12-02T08:15:30.000001Z");
    expect(decodeCursor(b, "mine", {})!.t).toBe("2026-12-02T08:15:30.000002Z");
  });

  it("is URL-safe and well under the length limit", () => {
    const longest = encodeCursor("queue", FILTERS, { t: T, i: ID });
    expect(longest).toMatch(/^[A-Za-z0-9_-]+$/);
    expect(longest.length).toBeLessThan(MAX_CURSOR_LENGTH);
  });

  it("refuses to ENCODE something that isn't a position", () => {
    expect(() => encodeCursor("audit", {}, { t: "2026-12-02T08:15:30Z", i: ID })).toThrow(
      RangeError,
    );
    expect(() => encodeCursor("audit", {}, { t: T, i: "1; drop table audit_log" })).toThrow(
      RangeError,
    );
  });
});

describe("a cursor belongs to ONE list under ONE set of filters", () => {
  it("another list's cursor is refused", () => {
    for (const kind of ["mine", "queue", "res"] as const) {
      expect(decodeCursor(good, kind, FILTERS)).toBeNull();
    }
  });

  it("is refused after any filter changes, is added or is removed", () => {
    expect(decodeCursor(good, "audit", { ...FILTERS, from: "2026-11-02" })).toBeNull();
    expect(decodeCursor(good, "audit", { ...FILTERS, to: "2026-12-31" })).toBeNull();
    expect(decodeCursor(good, "audit", { employeeId: FILTERS.employeeId })).toBeNull();
    expect(decodeCursor(good, "audit", {})).toBeNull();
  });

  it("key order and empty values don't change what the filters are", () => {
    const reordered = { to: undefined, from: FILTERS.from, employeeId: FILTERS.employeeId, x: "" };
    expect(filterHash(reordered)).toBe(filterHash(FILTERS));
    expect(decodeCursor(good, "audit", reordered)).toEqual({ t: T, i: ID });
  });
});

describe("hostile and broken input is never an error", () => {
  it.each([
    ["nothing", undefined],
    ["null", null],
    ["a number", 42],
    ["an array", [good]],
    ["empty", ""],
    ["not base64url", "abc=+/"],
    ["spaces", " " + good],
    ["oversized", "a".repeat(MAX_CURSOR_LENGTH + 1)],
    ["not JSON", b64("{not json")],
    ["a JSON string", b64('"x"')],
    ["a JSON array", b64([1, 2])],
    ["JSON null", b64("null")],
    ["a missing key", b64({ v: 1, k: "audit", f: body.f, t: T })],
    ["an extra key", b64({ ...body, extra: "x" })],
    ["another version", b64({ ...body, v: 2 })],
    ["a version as text", b64({ ...body, v: "1" })],
    ["an unknown list", b64({ ...body, k: "users" })],
    ["milliseconds only", b64({ ...body, t: "2026-12-02T08:15:30.123Z" })],
    ["no fraction", b64({ ...body, t: "2026-12-02T08:15:30Z" })],
    ["an offset form", b64({ ...body, t: "2026-12-02T16:15:30.123456+08:00" })],
    ["31 February", b64({ ...body, t: "2026-02-31T08:15:30.123456Z" })],
    ["month 13", b64({ ...body, t: "2026-13-02T08:15:30.123456Z" })],
    ["hour 24", b64({ ...body, t: "2026-12-02T24:00:00.000000Z" })],
    ["before 1970", b64({ ...body, t: "1969-12-31T23:59:59.000000Z" })],
    ["SQL in the time", b64({ ...body, t: "now(); drop table users" })],
    ["SQL in the id", b64({ ...body, i: "' or '1'='1" })],
    ["an upper-case uuid", b64({ ...body, i: ID.toUpperCase().replace("3", "A") })],
    ["a non-uuid id", b64({ ...body, i: "123" })],
    ["a number as the id", b64({ ...body, i: 1 })],
    ["truncated", good.slice(0, good.length - 7)],
  ])("%s → null", (_name, raw) => {
    expect(() => decodeCursor(raw, "audit", FILTERS)).not.toThrow();
    expect(decodeCursor(raw, "audit", FILTERS)).toBeNull();
  });
});

describe("timestamps", () => {
  it("only real instants with six fraction digits", () => {
    expect(isCursorTimestamp("2028-02-29T23:59:59.999999Z")).toBe(true); // leap day
    expect(isCursorTimestamp("2027-02-29T00:00:00.000000Z")).toBe(false);
  });

  it("memory timestamps are padded to microseconds and keep the database's order", () => {
    expect(toCursorTimestamp("2026-11-18T09:12:00.000Z")).toBe("2026-11-18T09:12:00.000000Z");
    expect(toCursorTimestamp("2026-11-18T09:12:00Z")).toBe("2026-11-18T09:12:00.000000Z");
    expect(toCursorTimestamp("2026-11-18T09:12:00.5Z")).toBe("2026-11-18T09:12:00.500000Z");
    expect(toCursorTimestamp("2026-11-18T09:12:00.123456Z")).toBe("2026-11-18T09:12:00.123456Z");
    expect(toCursorTimestamp("2026-11-18T17:12:00+08:00")).toBe("2026-11-18T09:12:00.000000Z");
    const sorted = ["2026-11-18T09:12:00.12Z", "2026-11-18T09:12:00.123Z"].map(toCursorTimestamp);
    expect([...sorted].sort()).toEqual(sorted);
  });
});

describe("pages", () => {
  const rows = (n: number) =>
    Array.from({ length: n }, (_, k) => ({
      id: `30000000-0000-4000-8000-${String(k).padStart(12, "0")}`,
      at: `2026-12-02T08:00:00.${String(999999 - k)}Z`,
    }));
  const page = (n: number, size: number) =>
    toPage(rows(n), {
      size,
      kind: "mine",
      filters: {},
      position: (r) => ({ t: r.at, i: r.id }),
      item: (r) => r.id,
    });

  it("50 per page; the API allows up to 100", () => {
    expect(PAGE_SIZE).toBe(50);
    expect(MAX_API_LIMIT).toBe(100);
  });

  it("a next cursor only when an older row exists — never on an exactly full last page", () => {
    expect(page(0, 3)).toEqual({ items: [], nextCursor: null });
    expect(page(2, 3).nextCursor).toBeNull();
    expect(page(3, 3).nextCursor).toBeNull(); // exactly full: the store found no extra row
    const more = page(4, 3);
    expect(more.items).toHaveLength(3);
    expect(decodeCursor(more.nextCursor, "mine", {})).toEqual({
      t: rows(4)[2]!.at,
      i: rows(4)[2]!.id,
    });
  });
});
