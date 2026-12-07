import {
  ActionRowSkeleton,
  BlockSkeleton,
  PageHeaderSkeleton,
  PageLoading,
  SectionHeadingSkeleton,
} from "@/components/skeletons/page-loading";
import {
  FilterBarSkeleton,
  PaginationSkeleton,
  TableSectionSkeleton,
  TableSkeleton,
} from "@/components/skeletons/table-page";

export default function Loading() {
  return (
    <PageLoading name="users">
      <PageHeaderSkeleton lines={2} />
      <section className="mb-8">
        <SectionHeadingSkeleton link={false} />
        <BlockSkeleton className="h-56" />
      </section>
      <FilterBarSkeleton fields={1} />
      <ActionRowSkeleton className="mb-4" />
      <TableSkeleton columns={5} rows={9} card="h-36" />
      <PaginationSkeleton />
      <TableSectionSkeleton columns={5} rows={5} />
    </PageLoading>
  );
}
