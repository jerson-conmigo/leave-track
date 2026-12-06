import { z } from "zod";
import {
  AUDIT_ACTIONS,
  type AuditEventFilter,
  type MyRequestFilter,
  type QueueFilter,
  REQUEST_STATUSES,
  type ResolutionEventFilter,
} from "@/lib/data/types";
import { isQueryableDate, screenPageSize } from "@/lib/pagination/page";

/**
 * TASK-050 — the URL parameters of the filtered lists (/requests, /approvals, /audit). Pages are
 * forgiving: anything unusable (including the empty value a GET form sends for "All") is dropped,
 * never an error. Dropping a filter shows more rows, but never rows outside the viewer's scope.
 * `rangeError` = From is after To: the page says so and shows nothing. Cursors are passed through
 * raw here; lib/pagination/cursor validates them against the list and these filters.
 */
const uuid = z.uuid().optional().catch(undefined);
const date = z.iso.date().refine(isQueryableDate).optional().catch(undefined);
const status = z.enum(REQUEST_STATUSES).optional().catch(undefined);
const action = z.enum(AUDIT_ACTIONS).optional().catch(undefined);
const cursor = z.string().min(1).optional().catch(undefined);

type Raw = Record<string, string | string[] | undefined>;
const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
const pick = (raw: Raw, key: string) => first(raw[key]) || undefined;

/** Only the keys that are set, so filters compare (and hash) the same however they were typed. */
function compact<T extends object>(o: T): T {
  return Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined)) as T;
}

const inverted = (f: { from?: string; to?: string }) => !!f.from && !!f.to && f.from > f.to;

export type ParsedFilters<F> = {
  filter: F;
  /** From is after To — show a message, run no query. */
  rangeError: boolean;
  cursor?: string;
  /** Records per page (`per`; `rper` for the resolution events). */
  pageSize: number;
};

function parsed<F extends { from?: string; to?: string }>(
  filter: F,
  raw: Raw,
  cursorKey = "cursor",
  sizeKey = "per",
): ParsedFilters<F> {
  return {
    filter,
    rangeError: inverted(filter),
    cursor: cursor.parse(pick(raw, cursorKey)),
    pageSize: screenPageSize(pick(raw, sizeKey)),
  };
}

export function parseMyRequestParams(raw: Raw): ParsedFilters<MyRequestFilter> {
  return parsed(
    compact<MyRequestFilter>({
      status: status.parse(pick(raw, "status")),
      leaveTypeId: uuid.parse(pick(raw, "type")),
      from: date.parse(pick(raw, "from")),
      to: date.parse(pick(raw, "to")),
    }),
    raw,
  );
}

export function parseQueueParams(raw: Raw): ParsedFilters<QueueFilter> {
  return parsed(
    compact<QueueFilter>({
      employeeId: uuid.parse(pick(raw, "person")),
      leaveTypeId: uuid.parse(pick(raw, "type")),
      from: date.parse(pick(raw, "from")),
      to: date.parse(pick(raw, "to")),
    }),
    raw,
  );
}

/**
 * /audit has two paged lists sharing employee, type and dates: the event log (also filtered by
 * Action; cursor `cursor`) and the resolution events (cursor `rcursor`).
 */
export function parseAuditParams(raw: Raw): {
  events: ParsedFilters<AuditEventFilter>;
  resolutions: ParsedFilters<ResolutionEventFilter>;
} {
  const shared = {
    employeeId: uuid.parse(pick(raw, "employee")), // the old "all" value is dropped too
    leaveTypeId: uuid.parse(pick(raw, "type")),
    from: date.parse(pick(raw, "from")),
    to: date.parse(pick(raw, "to")),
  };
  return {
    events: parsed(
      compact<AuditEventFilter>({ ...shared, action: action.parse(pick(raw, "action")) }),
      raw,
    ),
    resolutions: parsed(compact<ResolutionEventFilter>(shared), raw, "rcursor", "rper"),
  };
}

export { filterRecord } from "@/lib/pagination/page";
