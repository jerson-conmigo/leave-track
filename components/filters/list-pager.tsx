import { ChevronRight, ChevronsLeft, Info } from "lucide-react";
import Link from "next/link";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";

/** `/path?…` from the set parameters only. */
export function listHref(
  path: string,
  params: Record<string, string | undefined>,
  hash = "",
): string {
  const query = new URLSearchParams(
    Object.entries(params).filter((e): e is [string, string] => Boolean(e[1])),
  ).toString();
  return `${path}${query ? `?${query}` : ""}${hash}`;
}

/**
 * TASK-050 — keyset paging: "Newest" (only when past the first page) and "Older" (only when older
 * records exist). Plain links, so each page is bookmarkable.
 */
export function ListPager({
  label,
  newestHref,
  olderHref,
}: {
  /** Accessible name, e.g. "Audit log pages". */
  label: string;
  /** null on the first page. */
  newestHref: string | null;
  /** null at the end. */
  olderHref: string | null;
}) {
  return (
    <nav aria-label={label} className="flex flex-wrap items-center justify-between gap-2">
      <div>
        {newestHref ? (
          <Button variant="outline" asChild className="min-h-11 md:min-h-9">
            <Link href={newestHref}>
              <ChevronsLeft aria-hidden />
              Newest
            </Link>
          </Button>
        ) : null}
      </div>
      {olderHref ? (
        <Button variant="outline" asChild className="min-h-11 md:min-h-9">
          <Link href={olderHref}>
            Older
            <ChevronRight aria-hidden />
          </Link>
        </Button>
      ) : (
        <p className="text-sm text-muted-foreground">No older records</p>
      )}
    </nav>
  );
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

/** The cursor in the URL was invalid or made for other filters. */
export function StaleCursorNotice() {
  return (
    <Notice title="That page link is no longer valid">
      You&apos;re seeing the newest records instead.
    </Notice>
  );
}

/** From is after To: nothing was searched. */
export function RangeErrorNotice() {
  return (
    <Notice title="Check the dates">
      &ldquo;From&rdquo; is after &ldquo;To&rdquo;. Change one of them and apply the filters again.
    </Notice>
  );
}
