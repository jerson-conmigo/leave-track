import { DEFAULT_SCREEN_PAGE_SIZE, screenPageSize } from "@/lib/pagination/page";

/**
 * TASK-072 (ADR-LeaveTrack-E018) — numbered, anchored-offset pages for the SCREENS (the API stays
 * keyset). The anchor is a microsecond UTC timestamp: a page and its total cover only rows at or
 * before it, so records added later never shift pages. It is not a snapshot.
 */
export const TABLE_SORTS = {
  mine: ["created", "type", "start", "days", "status"],
  queue: ["created", "employee", "type", "start"],
  audit: ["when", "action", "employee", "type", "by"],
  res: ["when", "action", "employee", "by"],
  // TASK-073
  users: ["status", "name", "role", "manager"],
  userEvents: ["when", "person", "by"],
  settingChanges: ["when", "setting", "by"],
  identityEvents: ["when", "person", "action", "by"],
  resolutionQueue: ["deficit", "employee", "type", "accrual"],
  resolutions: ["proposed", "employee", "type", "status", "respond"],
  payroll: ["created", "employee", "worked", "status"],
  work: ["requested", "employee", "worked", "status"],
  notifications: ["created"],
  holidays: ["date", "name", "kind", "added"],
  policies: ["employee", "role", "type", "rate"],
} as const;

export type TableList = keyof typeof TABLE_SORTS;
export type SortOf<L extends TableList> = (typeof TABLE_SORTS)[L][number];
export type SortDir = "asc" | "desc";

/** "" = the page's first list; the others keep their own view in the same address. */
export type TablePrefix = "" | "r" | "u" | "h" | "w";

/** The direction of each list's default (first) sort. */
export const DEFAULT_DIR: Record<TableList, SortDir> = {
  mine: "desc",
  queue: "desc",
  audit: "desc",
  res: "desc",
  users: "asc",
  userEvents: "desc",
  settingChanges: "desc",
  identityEvents: "desc",
  resolutionQueue: "desc",
  resolutions: "desc",
  payroll: "desc",
  work: "desc",
  notifications: "desc",
  holidays: "asc",
  policies: "asc",
};

export type TableRequest<S extends string = string> = {
  page: number;
  size: number;
  sort: S;
  dir: SortDir;
  /** null = start a new anchor (now). */
  anchor: string | null;
};

export type TablePage<T> = {
  items: T[];
  /** Rows at or before the anchor that match. */
  total: number;
  page: number;
  pages: number;
  /** Matching rows added after the anchor. */
  newer: number;
  anchor: string;
};

export type ParsedTable<S extends string = string> = TableRequest<S> & {
  /** The URL asked for something unusable; the screen says what it showed instead. */
  badPage: boolean;
  badAnchor: boolean;
};

const ANCHOR = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{6}Z$/;
const isAnchor = (v: string) =>
  ANCHOR.test(v) &&
  !v.startsWith("0000-") &&
  // Rejects impossible dates, which Date would roll over.
  !Number.isNaN(Date.parse(v)) &&
  new Date(v).toISOString().slice(0, 19) === v.slice(0, 19);

type Raw = Record<string, string | string[] | undefined>;

/** `page`, `per`, `sort`, `dir`, `anchor` — or the same with `prefix` (another list). */
export function parseTableParams<L extends TableList>(
  raw: Raw,
  list: L,
  prefix: TablePrefix = "",
): ParsedTable<SortOf<L>> {
  const pick = (key: string) => {
    const v = raw[`${prefix}${key}`];
    return (Array.isArray(v) ? v[0] : v) || undefined;
  };
  const sorts: readonly SortOf<L>[] = TABLE_SORTS[list];
  const rawPage = pick("page");
  const page = rawPage && /^[1-9]\d{0,8}$/.test(rawPage) ? Number(rawPage) : null;
  const rawAnchor = pick("anchor");
  const anchor = rawAnchor && isAnchor(rawAnchor) ? rawAnchor : null;
  return {
    page: page ?? 1,
    size: screenPageSize(pick("per")),
    sort: sorts.find((s) => s === pick("sort")) ?? sorts[0]!,
    dir: pick("dir") === "asc" ? "asc" : pick("dir") === "desc" ? "desc" : DEFAULT_DIR[list],
    anchor,
    badPage: rawPage !== undefined && page === null,
    badAnchor: rawAnchor !== undefined && anchor === null,
  };
}

/** What links and forms carry for a list's view; defaults are left out of the address. */
export function tableParams(
  request: TableRequest,
  list: TableList,
  anchor: string | undefined,
  prefix: TablePrefix = "",
): Record<string, string | undefined> {
  return {
    [`${prefix}per`]: request.size === DEFAULT_SCREEN_PAGE_SIZE ? undefined : String(request.size),
    [`${prefix}sort`]: request.sort === TABLE_SORTS[list][0] ? undefined : request.sort,
    [`${prefix}dir`]: request.dir === DEFAULT_DIR[list] ? undefined : request.dir,
    [`${prefix}anchor`]: anchor,
  };
}

/** The page to read once the total is known: a page past the end becomes the last one. */
export function pageBounds(request: TableRequest, total: number) {
  const pages = Math.max(1, Math.ceil(total / request.size));
  const page = Math.min(Math.max(Math.trunc(request.page) || 1, 1), pages);
  return { page, pages, offset: (page - 1) * request.size };
}
