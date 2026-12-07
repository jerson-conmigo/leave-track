import { BalanceTilesSkeleton, RecentRequestsSkeleton } from "@/components/skeletons/cards";
import {
  PageHeaderSkeleton,
  PageLoading,
  SectionHeadingSkeleton,
} from "@/components/skeletons/page-loading";

export default function Loading() {
  return (
    <PageLoading name="dashboard">
      <PageHeaderSkeleton action />
      <section className="mb-8">
        <SectionHeadingSkeleton />
        <BalanceTilesSkeleton />
      </section>
      <section>
        <SectionHeadingSkeleton />
        <RecentRequestsSkeleton />
      </section>
    </PageLoading>
  );
}
