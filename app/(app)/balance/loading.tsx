import { BalanceTilesSkeleton } from "@/components/skeletons/cards";
import {
  BlockSkeleton,
  PageHeaderSkeleton,
  PageLoading,
} from "@/components/skeletons/page-loading";

export default function Loading() {
  return (
    <PageLoading name="balance">
      <PageHeaderSkeleton />
      <BalanceTilesSkeleton variant="full" />
      <BlockSkeleton className="mt-6 h-14" />
    </PageLoading>
  );
}
