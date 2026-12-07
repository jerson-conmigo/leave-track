import {
  ActionRowSkeleton,
  PageHeaderSkeleton,
  PageLoading,
} from "@/components/skeletons/page-loading";
import { Skeleton } from "@/components/ui/skeleton";

/** The filter card above a table: labelled fields, an optional note, then Apply / Clear. */
export function FilterBarSkeleton({
  fields = 4,
  note = false,
}: {
  fields?: number;
  note?: boolean;
}) {
  return (
    <div className="mb-4 flex flex-col gap-4 rounded-lg border bg-card p-4 shadow-xs" aria-hidden>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-[repeat(auto-fit,minmax(10rem,1fr))] lg:items-end">
        {Array.from({ length: fields }, (_, i) => (
          <div key={i} className="grid gap-1.5">
            <Skeleton className="h-4 w-16" />
            <Skeleton className="h-11 w-full md:h-9" />
          </div>
        ))}
      </div>
      {note ? <Skeleton className="h-4 w-full max-w-2xl" /> : null}
      <div className="flex flex-wrap items-center gap-2">
        <Skeleton className="h-11 flex-1 sm:w-32 sm:flex-none md:h-9" />
        <Skeleton className="h-11 flex-1 sm:w-32 sm:flex-none md:h-9" />
      </div>
    </div>
  );
}

/** "Sort by [ ] Order [ ]" — what replaces the column headers on a phone. */
export function SortRowSkeleton() {
  return (
    <div className="mb-4 flex flex-wrap items-center gap-3 md:hidden" aria-hidden>
      <Skeleton className="h-4 w-14" />
      <Skeleton className="h-11 w-32" />
      <Skeleton className="h-4 w-12" />
      <Skeleton className="h-11 w-32" />
    </div>
  );
}

/** The stacked cards a table turns into below the md breakpoint. */
export function CardListSkeleton({ count = 4, card = "h-40" }: { count?: number; card?: string }) {
  return (
    <div className="mb-4 flex flex-col gap-3 md:hidden" aria-hidden>
      {Array.from({ length: count }, (_, i) => (
        <Skeleton key={i} className={`${card} w-full rounded-xl`} />
      ))}
    </div>
  );
}

/**
 * A table from md up (header h-10, rows h-12 like the real ones; `row` overrides it for the
 * denser tables), and the sort row plus cards below md, as the real pages do.
 */
export function TableSkeleton({
  columns = 5,
  rows = 6,
  row = "h-12",
  card = "h-40",
}: {
  columns?: number;
  rows?: number;
  row?: string;
  card?: string;
}) {
  const grid = { gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` };
  return (
    <>
      <div className="mb-4 hidden overflow-hidden rounded-lg border bg-card md:block" aria-hidden>
        <div className="grid h-10 items-center gap-4 border-b px-2" style={grid}>
          {Array.from({ length: columns }, (_, i) => (
            <Skeleton key={i} className="h-4 w-20" />
          ))}
        </div>
        {Array.from({ length: rows }, (_, r) => (
          <div
            key={r}
            className={`grid ${row} items-center gap-4 border-b px-2 last:border-b-0`}
            style={grid}
          >
            {Array.from({ length: columns }, (_, i) => (
              <Skeleton key={i} className={`h-4 ${i === 0 ? "w-3/4" : "w-1/2"}`} />
            ))}
          </div>
        ))}
      </div>
      <SortRowSkeleton />
      <CardListSkeleton count={Math.min(rows, 10)} card={card} />
    </>
  );
}

/** "Page 1 of N · M records", the page buttons, then "Go to page" and "Records per page". */
export function PaginationSkeleton() {
  return (
    <div className="flex flex-col gap-3" aria-hidden>
      <Skeleton className="h-4 w-44" />
      <div className="flex flex-wrap items-center gap-2">
        {Array.from({ length: 3 }, (_, i) => (
          <Skeleton key={i} className="size-11 md:size-9" />
        ))}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-11 w-24 md:h-9" />
          <Skeleton className="h-11 w-14 md:h-9" />
        </div>
        <div className="flex items-center gap-2">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-11 w-20 md:h-9" />
        </div>
      </div>
    </div>
  );
}

/** A count line above a table ("10 records on this page"). */
export function RecordsLineSkeleton() {
  return <Skeleton className="mb-3 h-4 w-40" aria-hidden />;
}

/** header (+ action) + filters + table + pager: the shape of the app's table pages. */
export function TablePageSkeleton({
  name,
  lines = 1,
  action = "none",
  filters = 4,
  filterNote = false,
  recordsLine = false,
  columns = 5,
  rows = 6,
  row,
  card,
  pager = true,
  children,
}: {
  name: string;
  lines?: 1 | 2;
  /** "header": a button beside the title; "row": a button row under it. */
  action?: "none" | "header" | "row";
  filters?: number | false;
  filterNote?: boolean;
  recordsLine?: boolean;
  columns?: number;
  rows?: number;
  row?: string;
  card?: string;
  pager?: boolean;
  children?: React.ReactNode;
}) {
  return (
    <PageLoading name={name}>
      <PageHeaderSkeleton lines={lines} action={action === "header"} />
      {action === "row" ? <ActionRowSkeleton /> : null}
      {filters === false ? null : <FilterBarSkeleton fields={filters} note={filterNote} />}
      {recordsLine ? <RecordsLineSkeleton /> : null}
      <TableSkeleton columns={columns} rows={rows} row={row} card={card} />
      {pager ? <PaginationSkeleton /> : null}
      {children}
    </PageLoading>
  );
}

/** A titled second table lower on the page (resolution events, user changes): heading, table, pager. */
export function TableSectionSkeleton({
  columns = 5,
  rows = 5,
}: {
  columns?: number;
  rows?: number;
}) {
  return (
    <section className="mt-8" aria-hidden>
      <Skeleton className="mb-3 h-6 w-56" />
      <TableSkeleton columns={columns} rows={rows} card="h-32" />
      <PaginationSkeleton />
    </section>
  );
}
