import { BalanceTilesSkeleton } from "@/components/skeletons/cards";
import {
  BlockSkeleton,
  PageHeaderSkeleton,
  PageLoading,
} from "@/components/skeletons/page-loading";

/** The fallback for any signed-in page that has no loading layout of its own (TASK-069). */
export default function Loading() {
  return (
    <PageLoading name="app">
      <PageHeaderSkeleton />
      <BalanceTilesSkeleton />
      <BlockSkeleton className="mt-8 h-48" />
    </PageLoading>
  );
}
