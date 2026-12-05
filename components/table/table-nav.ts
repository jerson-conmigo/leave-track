import { listHref } from "@/components/filters/list-pager";
import type { SortDir } from "@/lib/pagination/offset";

/** TASK-072 — how one numbered list is addressed. Plain data, so servers can pass it down. */
export type TableNav = {
  /** Names the controls, e.g. "My requests". */
  name: string;
  path: string;
  hash?: string;
  /** "" or "r" (/audit's second list). */
  prefix: "" | "r";
  /** Every parameter of the current view EXCEPT this list's page. */
  params: Record<string, string | undefined>;
  sort: string;
  dir: SortDir;
  size: number;
  /** The sortable columns; the first is the default. */
  options: readonly { id: string; label: string }[];
};

type Change = { page?: number; size?: number; sort?: string; dir?: SortDir };

/** A sort or size change keeps the anchor and returns to page 1. */
export function tableHref(nav: TableNav, change: Change): string {
  const p = nav.prefix;
  const params = { ...nav.params };
  if (change.page !== undefined && change.page > 1) params[`${p}page`] = String(change.page);
  if (change.size !== undefined) params[`${p}per`] = String(change.size);
  if (change.sort !== undefined) params[`${p}sort`] = change.sort;
  if (change.dir !== undefined) params[`${p}dir`] = change.dir;
  return listHref(nav.path, params, nav.hash);
}

/** Choosing the sorted column flips it; a new one starts ascending (dates: newest first). */
export function nextSort(nav: TableNav, id: string): { sort: string; dir: SortDir } {
  if (id === nav.sort) return { sort: id, dir: nav.dir === "asc" ? "desc" : "asc" };
  return { sort: id, dir: id === nav.options[0]?.id ? "desc" : "asc" };
}
