import { TablePageSkeleton } from "@/components/skeletons/table-page";

export default function Loading() {
  return (
    <TablePageSkeleton
      name="holidays"
      lines={2}
      action="row"
      filters={false}
      columns={5}
      rows={3}
    />
  );
}
