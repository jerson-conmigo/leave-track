import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

/**
 * Balance cards as the dashboard ("compact") and Balance page ("full") lay them out: a 3-wide grid
 * with the fourth type (CTO) alone on the second row, where the card is a little shorter (it has
 * no "last added" line). The full card mirrors the real one: figure, divider, Balance / Waiting
 * for approval, the explanation and the footer line.
 */
export function BalanceTilesSkeleton({
  variant = "compact",
  count = 4,
}: {
  variant?: "compact" | "full";
  count?: number;
}) {
  const full = variant === "full";
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-hidden>
      {Array.from({ length: count }, (_, i) => {
        const first = i < 3;
        const height = full
          ? first
            ? "min-h-[17.25rem]"
            : "min-h-64"
          : first
            ? "min-h-[10.3rem]"
            : "min-h-36";
        return (
          <Card key={i} className={cn("gap-3 py-5", height)}>
            <CardHeader className="px-5">
              <div className="flex items-center gap-3">
                <Skeleton className="size-9 rounded-lg" />
                <div className="space-y-1.5">
                  <Skeleton className="h-4 w-20" />
                  <Skeleton className="h-3 w-24" />
                </div>
              </div>
            </CardHeader>
            <CardContent className="grid gap-3 px-5">
              <Skeleton className="h-9 w-40" />
              {full ? (
                <>
                  <div className="border-t" />
                  <div className="grid grid-cols-2 gap-4">
                    <div className="grid gap-1.5">
                      <Skeleton className="h-3 w-16" />
                      <Skeleton className="h-5 w-20" />
                    </div>
                    <div className="grid gap-1.5">
                      <Skeleton className="h-3 w-28" />
                      <Skeleton className="h-5 w-16" />
                    </div>
                  </div>
                  <div className="grid gap-1.5">
                    <Skeleton className="h-3 w-full" />
                    <Skeleton className="h-3 w-2/3" />
                  </div>
                  {first ? <Skeleton className="h-3 w-1/2" /> : null}
                </>
              ) : null}
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}

/** A titled card with a chart-sized block and a table-like block, for Analytics. */
export function ChartCardSkeleton() {
  return (
    <Card className="py-5" aria-hidden>
      <CardContent className="grid gap-4 px-5">
        <Skeleton className="h-5 w-48" />
        <Skeleton className="h-4 w-72 max-w-full" />
        <Skeleton className="h-72 w-full" />
        <div className="grid gap-3">
          {Array.from({ length: 8 }, (_, i) => (
            <Skeleton key={i} className="h-6 w-full" />
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

/** A card of a fixed height (profile sections, setting cards): title, a line, a field, a button. */
export function SectionCardSkeleton({ height, fields = 1 }: { height: string; fields?: number }) {
  return (
    <Card className={cn("gap-3 py-5", height)} aria-hidden>
      <CardHeader className="px-5">
        <Skeleton className="h-5 w-40" />
        <Skeleton className="h-4 w-full max-w-md" />
      </CardHeader>
      <CardContent className="grid gap-3 px-5">
        {Array.from({ length: fields }, (_, i) => (
          <Skeleton key={i} className="h-11 w-full md:h-9" />
        ))}
      </CardContent>
    </Card>
  );
}

/** The dashboard's "Recent requests": a table from md up, cards below it. */
export function RecentRequestsSkeleton() {
  return (
    <>
      <div className="hidden overflow-hidden rounded-lg border bg-card md:block" aria-hidden>
        <Skeleton className="m-2 h-6 w-[calc(100%-1rem)]" />
        {Array.from({ length: 3 }, (_, i) => (
          <div key={i} className="border-t p-2">
            <Skeleton className="h-8 w-full" />
          </div>
        ))}
      </div>
      <div className="flex flex-col gap-3 md:hidden" aria-hidden>
        {Array.from({ length: 3 }, (_, i) => (
          <Skeleton key={i} className="h-40 w-full rounded-xl" />
        ))}
      </div>
    </>
  );
}

/** Notification rows: a count line and "mark all", then one card per notification. */
export function NotificationRowsSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div className="flex flex-col gap-4" aria-hidden>
      <div className="flex items-center justify-between gap-2">
        <Skeleton className="h-4 w-40" />
        <Skeleton className="h-11 w-32 md:h-9" />
      </div>
      <div className="flex flex-col gap-3">
        {Array.from({ length: rows }, (_, i) => (
          <Skeleton key={i} className="h-20 w-full rounded-lg" />
        ))}
      </div>
    </div>
  );
}
