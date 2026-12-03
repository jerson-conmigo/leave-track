import {
  type CursorKind,
  type CursorPosition,
  decodeCursor,
  encodeCursor,
  type FilterRecord,
} from "@/lib/pagination/cursor";

/** TASK-050 — one page of a list, newest first. `nextCursor` null = nothing older. */
export type Page<T> = { items: T[]; nextCursor: string | null };

/** The API's page size when only a `cursor` is sent (no `limit`). */
export const PAGE_SIZE = 50;
/** TASK-050: the "Records per page" choices on screen, and the one used when none is chosen. */
export const PAGE_SIZE_OPTIONS = [5, 10, 20, 100] as const;
export const DEFAULT_SCREEN_PAGE_SIZE = 10;
/** A `per` URL value: one of the choices, otherwise the default. */
export const screenPageSize = (raw: string | undefined): number =>
  PAGE_SIZE_OPTIONS.find((n) => String(n) === raw) ?? DEFAULT_SCREEN_PAGE_SIZE;
/** Postgres has no year 0, though "0000-01-01" is well-formed ISO text. */
export const isQueryableDate = (value: string): boolean => !value.startsWith("0000-");
/** For links and forms: the `per` value to carry, or nothing when it is the default. */
export const perParam = (size: number): string | undefined =>
  size === DEFAULT_SCREEN_PAGE_SIZE ? undefined : String(size);
/** The most the API returns in one page when a client asks for a `limit`. */
export const MAX_API_LIMIT = 100;

/** The filter object a cursor's hash is computed from, as name -> value strings. */
export const filterRecord = (filter: object): FilterRecord => ({ ...(filter as FilterRecord) });

/** A requested page size, kept within 1..MAX_API_LIMIT. */
export const clampPageSize = (limit: number): number =>
  Math.min(Math.max(Math.trunc(limit) || PAGE_SIZE, 1), MAX_API_LIMIT);

/** What a store needs to read one page: how many, and after which row (null = newest). */
export type PageRequest = { limit: number; after?: CursorPosition | null };

const byNewest = (a: CursorPosition, b: CursorPosition) =>
  a.t === b.t ? (a.i < b.i ? -1 : a.i > b.i ? 1 : 0) : a.t < b.t ? 1 : -1;

/**
 * The in-memory stores' keyset: rows newest first (timestamp desc, id asc), only those AFTER the
 * cursor, at most `size + 1` (the extra one tells `toPage` that older rows exist). Mirrors the SQL.
 */
export function keysetSlice<R>(
  rows: readonly R[],
  position: (row: R) => CursorPosition,
  after: CursorPosition | null | undefined,
  size: number,
): R[] {
  return [...rows]
    .sort((a, b) => byNewest(position(a), position(b)))
    .filter((row) => !after || byNewest(after, position(row)) < 0)
    .slice(0, size + 1);
}

/**
 * Turns `size + 1` rows (the store asks for one extra) into a page: the first `size`, and a cursor
 * naming the last of them only when an older row exists.
 */
export function toPage<R, T>(
  rows: readonly R[],
  options: {
    size: number;
    kind: CursorKind;
    filters: FilterRecord;
    position: (row: R) => CursorPosition;
    item: (row: R) => T;
  },
): Page<T> {
  const { size, kind, filters, position, item } = options;
  const kept = rows.slice(0, size);
  const last = kept[kept.length - 1];
  return {
    items: kept.map(item),
    nextCursor: rows.length > size && last ? encodeCursor(kind, filters, position(last)) : null,
  };
}

/**
 * The cursor a page was asked for: its position, or `stale` when the parameter isn't a cursor of
 * this list under these filters — the page then shows the newest records and says so.
 */
export function resolveCursor(
  raw: string | undefined,
  kind: CursorKind,
  filter: object,
): { after: CursorPosition | null; stale: boolean } {
  const after = raw ? decodeCursor(raw, kind, filterRecord(filter)) : null;
  return { after, stale: Boolean(raw) && !after };
}
