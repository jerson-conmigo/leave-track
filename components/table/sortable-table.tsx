"use client";

import {
  rowPaginationFeature,
  rowSortingFeature,
  tableFeatures,
  useTable,
  type ColumnDef,
} from "@tanstack/react-table";
import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";
import Link from "next/link";
import { useMemo } from "react";
import { nextSort, tableHref, type TableNav } from "@/components/table/table-nav";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";

export type Column<T> = {
  /** Also the sort id, when the list can be sorted by it. */
  id: string;
  header: React.ReactNode;
  cell: (row: T) => React.ReactNode;
  className?: string;
};

const features = tableFeatures({ rowSortingFeature, rowPaginationFeature });

/**
 * TASK-072 — the desktop table of a list, on TanStack Table with MANUAL sorting and pagination:
 * the server sorts and pages; the URL holds the state; sortable headers are links. Cells are
 * called as functions (not mounted as components), so their buttons keep focus across renders.
 * Without `nav` it is a plain table.
 */
export function SortableTable<T extends { id: string }>({
  label,
  columns,
  rows,
  nav,
}: {
  label: string;
  columns: readonly Column<T>[];
  rows: T[];
  nav?: TableNav;
}) {
  const defs = useMemo<ColumnDef<typeof features, T>[]>(
    () => columns.map((c) => ({ id: c.id, accessorFn: (row: T) => row.id })),
    [columns],
  );
  const table = useTable({
    features,
    columns: defs,
    data: rows,
    getRowId: (row: T) => row.id,
    manualSorting: true,
    manualPagination: true,
    state: {
      sorting: nav ? [{ id: nav.sort, desc: nav.dir === "desc" }] : [],
      pagination: { pageIndex: 0, pageSize: nav?.size ?? rows.length },
    },
  });
  const byId = new Map(columns.map((c) => [c.id, c]));

  return (
    <Table aria-label={label}>
      <TableHeader>
        {table.getHeaderGroups().map((group) => (
          <TableRow key={group.id}>
            {group.headers.map((header) => {
              const column = byId.get(header.column.id)!;
              const sortable = nav?.options.some((o) => o.id === column.id);
              const active = sortable && nav?.sort === column.id;
              const Icon = !active ? ArrowUpDown : nav?.dir === "asc" ? ArrowUp : ArrowDown;
              return (
                <TableHead
                  key={header.id}
                  // A column's class is for its cells; headers keep one look and line up.
                  className={cn(column.className, "align-middle text-sm text-foreground")}
                  aria-sort={active ? (nav?.dir === "asc" ? "ascending" : "descending") : undefined}
                >
                  {nav && sortable ? (
                    <Link
                      href={tableHref(nav, nextSort(nav, column.id))}
                      scroll={false}
                      className="inline-flex min-h-9 items-center gap-1 rounded-sm underline-offset-4 outline-none hover:underline focus-visible:ring-[3px] focus-visible:ring-ring/50"
                    >
                      {column.header}
                      <Icon
                        aria-hidden
                        className={cn("size-3.5", !active && "text-muted-foreground")}
                      />
                    </Link>
                  ) : (
                    column.header
                  )}
                </TableHead>
              );
            })}
          </TableRow>
        ))}
      </TableHeader>
      <TableBody>
        {table.getRowModel().rows.map((row) => (
          <TableRow key={row.id}>
            {columns.map((c) => (
              <TableCell key={c.id} className={c.className}>
                {c.cell(row.original)}
              </TableCell>
            ))}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
