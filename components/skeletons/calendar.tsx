import { Skeleton } from "@/components/ui/skeleton";

/**
 * The calendar page below its header: Previous / month / Next with the Month grid / List toggle,
 * the summary line, then — from md up — the weekday row and five week rows (h-[6.9rem]); on a
 * phone the month is a list of day cards.
 */
export function CalendarSkeleton() {
  return (
    <div className="pt-5" aria-hidden>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <Skeleton className="h-11 w-28 md:h-9" />
          <Skeleton className="h-6 w-28" />
          <Skeleton className="h-11 w-20 md:h-9" />
        </div>
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <Skeleton className="h-11 w-28 md:h-9" />
          <Skeleton className="h-11 w-16 md:h-9" />
        </div>
      </div>
      <Skeleton className="mb-5 h-4 w-full max-w-md" />
      <div className="hidden md:block">
        <div className="mb-3 grid grid-cols-7 gap-1">
          {Array.from({ length: 7 }, (_, i) => (
            <Skeleton key={i} className="mx-auto h-4 w-10" />
          ))}
        </div>
        <div className="grid grid-cols-7 gap-px">
          {Array.from({ length: 35 }, (_, i) => (
            <Skeleton key={i} className="h-[6.9rem] w-full rounded-none" />
          ))}
        </div>
      </div>
      <div className="flex flex-col gap-3 md:hidden">
        {Array.from({ length: 8 }, (_, i) => (
          <Skeleton key={i} className="h-36 w-full rounded-xl" />
        ))}
      </div>
    </div>
  );
}
