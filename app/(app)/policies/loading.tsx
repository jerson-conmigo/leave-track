import { TablePageSkeleton } from "@/components/skeletons/table-page";

export default function Loading() {
  return (
    <TablePageSkeleton
      name="policies"
      lines={2}
      action="row"
      filters={false}
      columns={6}
      rows={10}
    />
  );
}
