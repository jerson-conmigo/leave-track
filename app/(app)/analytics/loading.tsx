import { ChartCardSkeleton } from "@/components/skeletons/cards";
import { PageHeaderSkeleton, PageLoading } from "@/components/skeletons/page-loading";
import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <PageLoading name="analytics" className="mx-auto flex max-w-3xl flex-col gap-6">
      <PageHeaderSkeleton />
      <div className="flex flex-wrap items-center gap-2" aria-hidden>
        <Skeleton className="h-11 w-28 md:h-9" />
        <Skeleton className="h-11 w-28 md:h-9" />
        <Skeleton className="h-11 w-24 md:h-9" />
      </div>
      <ChartCardSkeleton />
      <ChartCardSkeleton />
      <ChartCardSkeleton />
    </PageLoading>
  );
}
