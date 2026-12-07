import { SectionCardSkeleton } from "@/components/skeletons/cards";
import { PageHeaderSkeleton, PageLoading } from "@/components/skeletons/page-loading";

export default function Loading() {
  return (
    <PageLoading name="profile" className="mx-auto flex max-w-2xl flex-col gap-6">
      <PageHeaderSkeleton />
      <SectionCardSkeleton height="h-[388px]" fields={4} />
      <SectionCardSkeleton height="h-36" />
      <SectionCardSkeleton height="h-[260px]" fields={2} />
    </PageLoading>
  );
}
