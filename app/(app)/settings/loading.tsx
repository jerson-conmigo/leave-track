import { SectionCardSkeleton } from "@/components/skeletons/cards";
import {
  PageHeaderSkeleton,
  PageLoading,
  SectionHeadingSkeleton,
} from "@/components/skeletons/page-loading";
import { TableSkeleton } from "@/components/skeletons/table-page";

export default function Loading() {
  return (
    <PageLoading name="settings">
      <PageHeaderSkeleton lines={2} />
      <div className="mb-8 grid gap-4 md:grid-cols-2">
        <SectionCardSkeleton height="h-[296px]" fields={2} />
        <SectionCardSkeleton height="h-[296px]" fields={2} />
        <SectionCardSkeleton height="h-[296px]" fields={2} />
        <SectionCardSkeleton height="h-[296px]" fields={2} />
      </div>
      <SectionHeadingSkeleton link={false} />
      <TableSkeleton columns={4} rows={6} />
    </PageLoading>
  );
}
