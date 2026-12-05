import { createHash } from "node:crypto";

/**
 * TASK-050 (US-23, ADR-LeaveTrack-E017) — keyset-pagination cursors.
 *
 * A cursor is `base64url(JSON)` naming the LAST row of a page: its list (`k`), a hash of the
 * filters it was produced under (`f`), its timestamp with MICROSECONDS exactly as the database
 * holds it (`t` — never passed through a JavaScript Date, which keeps only milliseconds) and its
 * id (`i`). Lists are ordered newest first (timestamp desc, id asc).
 *
 * It is not signed on purpose: a cursor only chooses a starting position; every query applies the
 * same scope predicate whatever it says, so a forged one can't widen access.
 *
 * What keyset pagination does and does not promise:
 *  - newly inserted rows never shift, duplicate or drop rows already paged past;
 *  - it is NOT a snapshot: a row whose status or content changes between two page requests is
 *    shown as it is when its page is read (and can leave or enter a filtered list);
 *  - a transaction that commits late with an older timestamp can be missed until the reader
 *    reloads from the newest page.
 */
export const CURSOR_KINDS = ["mine", "queue", "audit", "res"] as const;
export type CursorKind = (typeof CURSOR_KINDS)[number];

export type CursorPosition = {
  /** `YYYY-MM-DDTHH:MM:SS.ffffffZ` (six fraction digits, UTC). */
  t: string;
  /** The row's uuid (tie-break). */
  i: string;
};

/** Filters as they identify a list: name → value; empty or absent values are ignored. */
export type FilterRecord = Record<string, string | undefined>;

export const MAX_CURSOR_LENGTH = 256;
const VERSION = 1;
const BASE64URL = /^[A-Za-z0-9_-]+$/;
const TIMESTAMP = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})\.(\d{6})Z$/;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

/** A real instant written with exactly six fraction digits (no 31 February, no hour 24). */
export function isCursorTimestamp(value: string): boolean {
  const m = TIMESTAMP.exec(value);
  if (!m) return false;
  const [year, month, day, hour, minute, second] = m.slice(1, 7).map(Number) as [
    number,
    number,
    number,
    number,
    number,
    number,
  ];
  if (year < 1970) return false;
  const d = new Date(Date.UTC(year, month - 1, day, hour, minute, second));
  return (
    d.getUTCFullYear() === year &&
    d.getUTCMonth() === month - 1 &&
    d.getUTCDate() === day &&
    d.getUTCHours() === hour &&
    d.getUTCMinutes() === minute &&
    d.getUTCSeconds() === second
  );
}

/**
 * For the in-memory store: its ISO strings in cursor form (six fraction digits), keeping any
 * microseconds they already carry, so they compare in the same order as the database's.
 */
export function toCursorTimestamp(iso: string): string {
  const m = /^(\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2})(?:\.(\d{1,6}))?Z$/.exec(iso);
  if (m) return `${m[1]}.${(m[2] ?? "").padEnd(6, "0")}Z`;
  return new Date(iso).toISOString().replace("Z", "000Z"); // an offset form: milliseconds
}

/** The same filters give the same hash, in any key order; empty values don't count. */
export function filterHash(filters: FilterRecord): string {
  const canonical = Object.keys(filters)
    .filter((k) => filters[k] !== undefined && filters[k] !== "")
    .sort()
    .map((k) => [k, filters[k]]);
  return createHash("sha256").update(JSON.stringify(canonical)).digest("base64url").slice(0, 12);
}

export function encodeCursor(
  kind: CursorKind,
  filters: FilterRecord,
  position: CursorPosition,
): string {
  if (!isCursorTimestamp(position.t) || !UUID.test(position.i)) {
    throw new RangeError("Not a cursor position");
  }
  const body = { v: VERSION, k: kind, f: filterHash(filters), t: position.t, i: position.i };
  return Buffer.from(JSON.stringify(body)).toString("base64url");
}

/**
 * The position a client's cursor names — or null for anything that isn't a well-formed cursor of
 * THIS list under THESE filters (malformed, oversized, another list's, or made before the filters
 * changed). Never throws. Callers show the newest page (UI) or answer 400 (API).
 */
export function decodeCursor(
  raw: unknown,
  kind: CursorKind,
  filters: FilterRecord,
): CursorPosition | null {
  if (typeof raw !== "string" || raw.length === 0 || raw.length > MAX_CURSOR_LENGTH) return null;
  if (!BASE64URL.test(raw)) return null;
  let body: unknown;
  try {
    body = JSON.parse(Buffer.from(raw, "base64url").toString("utf8"));
  } catch {
    return null;
  }
  if (typeof body !== "object" || body === null || Array.isArray(body)) return null;
  const { v, k, f, t, i } = body as Record<string, unknown>;
  if (Object.keys(body).sort().join() !== "f,i,k,t,v") return null;
  if (v !== VERSION || k !== kind || f !== filterHash(filters)) return null;
  if (typeof t !== "string" || !isCursorTimestamp(t)) return null;
  if (typeof i !== "string" || !UUID.test(i)) return null;
  return { t, i };
}
