import { toCursorTimestamp } from "@/lib/pagination/cursor";
import { pageBounds, type TablePage, type TableRequest } from "@/lib/pagination/offset";

type Value = string | number;

/** TASK-072: mirrors lib/data/numbered.ts — anchored rows, sorted with an id tie-break, one page. */
export function numbered<R, S extends string>(
  rows: readonly R[],
  request: TableRequest<S>,
  position: (row: R) => { t: string; i: string },
  sorts: Record<S, (row: R) => Value>,
  tie: Partial<Record<S, (row: R) => Value>> = {},
): TablePage<R> {
  const anchor = request.anchor ?? toCursorTimestamp(new Date().toISOString());
  const kept = rows.filter((r) => position(r).t <= anchor);
  const { page, pages, offset } = pageBounds(request, kept.length);
  const value = sorts[request.sort];
  const then = (tie as Record<string, ((row: R) => Value) | undefined>)[request.sort];
  const sign = request.dir === "asc" ? 1 : -1;
  const sorted = [...kept].sort((a, b) => {
    const [x, y] = [value(a), value(b)];
    if (x !== y) return x < y ? -sign : sign;
    if (then) {
      const [m, n] = [then(a), then(b)];
      if (m !== n) return m < n ? -1 : 1;
    }
    return position(a).i < position(b).i ? -1 : 1;
  });
  return {
    items: sorted.slice(offset, offset + request.size),
    total: kept.length,
    newer: rows.length - kept.length,
    page,
    pages,
    anchor,
  };
}
