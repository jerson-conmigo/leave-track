import {
  BlockSkeleton,
  PageHeaderSkeleton,
  PageLoading,
  SectionHeadingSkeleton,
} from "@/components/skeletons/page-loading";

export default function Loading() {
  return (
    <PageLoading name="payroll">
      <PageHeaderSkeleton lines={2} />
      <BlockSkeleton className="mb-8 h-56" />
      <SectionHeadingSkeleton link={false} />
      <BlockSkeleton className="mb-8 h-52" />
      <SectionHeadingSkeleton link={false} />
      <BlockSkeleton className="h-52" />
    </PageLoading>
  );
}
