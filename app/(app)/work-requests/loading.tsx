import { WorkRequestFormSkeleton } from "@/components/skeletons/forms";
import {
  BlockSkeleton,
  PageHeaderSkeleton,
  PageLoading,
  SectionHeadingSkeleton,
} from "@/components/skeletons/page-loading";

export default function Loading() {
  return (
    <PageLoading name="work-requests">
      <PageHeaderSkeleton lines={2} />
      <WorkRequestFormSkeleton />
      <SectionHeadingSkeleton link={false} />
      <BlockSkeleton className="h-52" />
    </PageLoading>
  );
}
