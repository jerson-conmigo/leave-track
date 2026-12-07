import { BlockSkeleton, SectionHeadingSkeleton } from "@/components/skeletons/page-loading";
import { TablePageSkeleton } from "@/components/skeletons/table-page";

export default function Loading() {
  return (
    <TablePageSkeleton name="approvals" filters={4} columns={7} rows={3} row="h-[3.25rem]">
      <div className="mt-8">
        <SectionHeadingSkeleton link={false} />
        <BlockSkeleton className="h-56" />
      </div>
    </TablePageSkeleton>
  );
}
