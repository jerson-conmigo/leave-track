import { TablePageSkeleton, TableSectionSkeleton } from "@/components/skeletons/table-page";

export default function Loading() {
  return (
    <TablePageSkeleton
      name="audit"
      lines={2}
      filters={5}
      filterNote
      recordsLine
      columns={6}
      rows={10}
      row="h-10"
      card="h-32"
    >
      <TableSectionSkeleton columns={5} rows={3} />
      <TableSectionSkeleton columns={5} rows={3} />
    </TablePageSkeleton>
  );
}
