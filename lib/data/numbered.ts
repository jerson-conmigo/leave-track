import { type SqlClient, type SqlRow } from "@/lib/db/sql";
import { pageBounds, type TablePage, type TableRequest } from "@/lib/pagination/offset";

/** A timestamp column as an anchor or cursor carries it: UTC, MICROSECONDS, never a JS Date. */
export const cursorTs = (column: string) =>
  `to_char(${column} at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.US"Z"')`;

/**
 * TASK-072 — one numbered page. The total and newer counts use the rows' own FROM / WHERE.
 * Every text here is written by the caller; nothing from a request reaches the SQL text.
 */
export async function numbered<R extends SqlRow, S extends string>(
  sql: SqlClient,
  request: TableRequest<S>,
  list: {
    select: string;
    from: string;
    where: string;
    params: (string | null)[];
    ts: string;
    id: string;
    sorts: Record<S, string>;
    /** Fixed order between the sorted column and the id. */
    tie?: Partial<Record<S, string>>;
  },
): Promise<TablePage<R>> {
  const { select, from, where, params, ts, id } = list;
  let anchor = request.anchor;
  if (!anchor) {
    const [now] = await sql.query<{ anchor: string }>(`select ${cursorTs("now()")} anchor`);
    anchor = now!.anchor;
  }
  const n = params.length + 1;
  const at = `$${n}::text::timestamptz`;
  const [counts] = await sql.query<{ total: number; newer: number }>(
    `select count(*) filter (where ${ts} <= ${at})::int total,
            count(*) filter (where ${ts} > ${at})::int newer
       from ${from}
      where ${where}`,
    [...params, anchor],
  );
  const { total, newer } = counts!;
  const { page, pages, offset } = pageBounds(request, total);
  const direction = request.dir === "asc" ? "asc" : "desc";
  const tie = list.tie?.[request.sort];
  const order = [`${list.sorts[request.sort]} ${direction}`, tie, id].filter(Boolean).join(", ");
  const items = await sql.query<R>(
    `select ${select}
       from ${from}
      where ${where} and ${ts} <= ${at}
      order by ${order}
      limit $${n + 1} offset $${n + 2}`,
    [...params, anchor, request.size, offset],
  );
  return { items, total, newer, page, pages, anchor };
}
