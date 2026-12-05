import { Info } from "lucide-react";
import Link from "next/link";
import { listHref } from "@/components/filters/list-pager";
import { SoftForm, SoftInput, SoftSubmit } from "@/components/filters/soft-form";
import { PageSize } from "@/components/table/table-choice";
import { tableHref, type TableNav } from "@/components/table/table-nav";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import type { ParsedTable, TablePage } from "@/lib/pagination/offset";

const TOUCH = "min-h-11 min-w-11 md:min-h-9 md:min-w-9";

/** 1 … 4 5 6 … 20 */
export function pageNumbers(page: number, pages: number): (number | "gap")[] {
  const shown = [...new Set([1, page - 1, page, page + 1, pages])]
    .filter((n) => n >= 1 && n <= pages)
    .sort((a, b) => a - b);
  return shown.flatMap((n, i) => (i > 0 && n - shown[i - 1]! > 1 ? ["gap" as const, n] : [n]));
}

function Notice({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <Alert role="status">
      <Info aria-hidden />
      <AlertTitle>{title}</AlertTitle>
      <AlertDescription>{children}</AlertDescription>
    </Alert>
  );
}

/**
 * What the address asked for versus what is shown, and records added since the anchor (checked on
 * navigation or reload only — no polling).
 */
export function TableNotices({
  nav,
  request,
  result,
}: {
  nav: TableNav;
  request: ParsedTable;
  result: TablePage<unknown>;
}) {
  const p = nav.prefix;
  const newest = listHref(nav.path, { ...nav.params, [`${p}anchor`]: undefined }, nav.hash);
  return (
    <>
      {request.badPage || request.page !== result.page ? (
        <Notice title="That page doesn't exist">
          You&apos;re seeing page {result.page} of {result.pages}.
        </Notice>
      ) : null}
      {request.badAnchor ? (
        <Notice title="That page link is no longer valid">
          You&apos;re seeing the newest records instead.
        </Notice>
      ) : null}
      {result.newer > 0 ? (
        <Notice title={`${nav.name}: newer records were added`}>
          <p>
            {result.newer} {result.newer === 1 ? "record is" : "records are"} not in these pages.{" "}
            <Link href={newest} className="font-medium text-primary underline underline-offset-4">
              Show newest
            </Link>
          </p>
        </Notice>
      ) : null}
    </>
  );
}

/** TASK-072 — total, numbered pages, Go to page and Records per page. */
export function TablePagination({ nav, result }: { nav: TableNav; result: TablePage<unknown> }) {
  const { page, pages, total } = result;
  const goName = `${nav.prefix}page`;
  const step = (to: number, label: string) =>
    to >= 1 && to <= pages ? (
      <Button variant="outline" asChild className={TOUCH}>
        <Link href={tableHref(nav, { page: to })}>{label}</Link>
      </Button>
    ) : null;
  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm text-muted-foreground">
        Page {page} of {pages} · {total} {total === 1 ? "record" : "records"}
      </p>
      <nav aria-label={`${nav.name} pages`} className="flex flex-wrap items-center gap-2">
        {step(page - 1, "Previous")}
        {pageNumbers(page, pages).map((n, i) =>
          n === "gap" ? (
            <span key={`gap-${i}`} aria-hidden>
              …
            </span>
          ) : (
            <Button key={n} variant={n === page ? "default" : "outline"} asChild className={TOUCH}>
              <Link
                href={tableHref(nav, { page: n })}
                aria-label={`Page ${n}`}
                aria-current={n === page ? "page" : undefined}
              >
                {n}
              </Link>
            </Button>
          ),
        )}
        {step(page + 1, "Next")}
      </nav>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <SoftForm
          action={`${nav.path}${nav.hash ?? ""}`}
          label={`${nav.name}: go to page`}
          values={{ [goName]: "" }}
          className="flex flex-wrap items-center gap-2"
        >
          {Object.entries(nav.params).map(([k, v]) =>
            v ? <input key={k} type="hidden" name={k} value={v} /> : null,
          )}
          <label htmlFor={goName} className="text-sm font-medium">
            Go to page
          </label>
          <SoftInput
            id={goName}
            name={goName}
            type="number"
            min={1}
            required
            className="h-11 w-24 rounded-md border border-input bg-background px-3 text-base shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 md:h-9 md:text-sm"
          />
          <SoftSubmit variant="outline" className={TOUCH}>
            Go
          </SoftSubmit>
        </SoftForm>
        <PageSize nav={nav} />
      </div>
    </div>
  );
}
