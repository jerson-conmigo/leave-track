import { CalendarSkeleton } from "@/components/skeletons/calendar";
import { PageHeaderSkeleton, PageLoading } from "@/components/skeletons/page-loading";

export default function Loading() {
  return (
    <PageLoading name="calendar">
      <PageHeaderSkeleton />
      <CalendarSkeleton />
    </PageLoading>
  );
}
