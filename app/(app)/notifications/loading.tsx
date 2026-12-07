import { NotificationRowsSkeleton } from "@/components/skeletons/cards";
import { PageHeaderSkeleton, PageLoading } from "@/components/skeletons/page-loading";
import { PaginationSkeleton } from "@/components/skeletons/table-page";

export default function Loading() {
  return (
    <PageLoading name="notifications">
      <PageHeaderSkeleton />
      <NotificationRowsSkeleton />
      <div className="mt-4">
        <PaginationSkeleton />
      </div>
    </PageLoading>
  );
}
