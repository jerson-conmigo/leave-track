import {
  BlockSkeleton,
  PageHeaderSkeleton,
  PageLoading,
} from "@/components/skeletons/page-loading";
import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <PageLoading name="resolutions">
      <PageHeaderSkeleton />
      <div className="mb-4 flex flex-wrap gap-2" aria-hidden>
        <Skeleton className="h-11 w-36 md:h-[2.7rem]" />
        <Skeleton className="h-11 w-44 md:h-[2.7rem]" />
        <Skeleton className="h-11 w-40 md:h-[2.7rem]" />
        <Skeleton className="h-11 w-20 md:h-[2.7rem]" />
      </div>
      <BlockSkeleton className="h-56" />
    </PageLoading>
  );
}
