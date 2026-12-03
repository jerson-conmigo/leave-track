import { AppError } from "@/lib/api/errors";
import { repository } from "@/lib/data/repositories";
import type { MyRequestFilter, QueueFilter } from "@/lib/data/types";
import { type CursorKind, decodeCursor } from "@/lib/pagination/cursor";
import {
  filterRecord,
  MAX_API_LIMIT,
  type Page,
  PAGE_SIZE,
  type PageRequest,
} from "@/lib/pagination/page";
import { ListPagingQuerySchema } from "@/lib/validation/api";

/**
 * TASK-050 — GET /api/leave-requests with filters and / or pagination (ADR-LeaveTrack-E017).
 * Pagination is opt-in: with `limit` or `cursor` one page comes back with `nextCursor`; with only
 * filters, every matching row comes back and there is no `nextCursor`. The subject and the queue
 * scope are always the session user's, whatever the parameters say.
 */
type Paging = ReturnType<typeof ListPagingQuerySchema.parse>;

/** null = none of the new parameters was sent: answer exactly as before. */
export function parseListPaging(params: URLSearchParams): Paging | null {
  const given = Object.fromEntries(
    Object.keys(ListPagingQuerySchema.shape)
      .map((key) => [key, params.get(key)] as const)
      .filter((e): e is [(typeof e)[0], string] => Boolean(e[1])),
  );
  if (Object.keys(given).length === 0) return null;
  const parsed = ListPagingQuerySchema.safeParse(given);
  if (!parsed.success) {
    throw new AppError("VALIDATION_ERROR", parsed.error.issues[0]?.message ?? "Invalid query.");
  }
  const { from, to } = parsed.data;
  if (from && to && from > to) {
    throw new AppError("VALIDATION_ERROR", "`from` must be on or before `to`.");
  }
  return parsed.data;
}

const compact = <T extends object>(o: T): T =>
  Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined)) as T;

async function read<T>(
  paging: Paging,
  kind: CursorKind,
  filter: object,
  fetch: (page: PageRequest) => Promise<Page<T>>,
): Promise<{ items: T[]; nextCursor?: string | null }> {
  const decode = (cursor: string) => {
    const after = decodeCursor(cursor, kind, filterRecord(filter));
    if (!after) {
      throw new AppError("VALIDATION_ERROR", "Invalid cursor, or the filters changed since.");
    }
    return after;
  };
  if (paging.limit !== undefined || paging.cursor !== undefined) {
    return fetch({
      limit: paging.limit ?? PAGE_SIZE,
      after: paging.cursor ? decode(paging.cursor) : null,
    });
  }
  // Filters only: nothing asked for pages, so return everything that matches.
  const items: T[] = [];
  let after: PageRequest["after"] = null;
  for (;;) {
    const page: Page<T> = await fetch({ limit: MAX_API_LIMIT, after });
    items.push(...page.items);
    if (!page.nextCursor) return { items };
    after = decode(page.nextCursor);
  }
}

export async function listMine(userId: string, paging: Paging) {
  const filter = compact<MyRequestFilter>({
    status: paging.requestStatus,
    leaveTypeId: paging.type,
    from: paging.from,
    to: paging.to,
  });
  const { items, ...rest } = await read(paging, "mine", filter, (page) =>
    repository.listMyRequestsPage(userId, filter, page),
  );
  return { requests: items, ...rest };
}

export async function listQueue(approverId: string, paging: Paging) {
  const filter = compact<QueueFilter>({
    employeeId: paging.person,
    leaveTypeId: paging.type,
    from: paging.from,
    to: paging.to,
  });
  const { items, ...rest } = await read(paging, "queue", filter, (page) =>
    repository.listTeamRequestsPage(approverId, filter, page),
  );
  return { requests: items, ...rest };
}
