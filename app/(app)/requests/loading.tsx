"use client";

import { usePathname } from "next/navigation";
import { NewRequestSkeleton } from "@/components/skeletons/forms";
import { TablePageSkeleton } from "@/components/skeletons/table-page";

/**
 * Next shows the OUTERMOST loading file of a new route first, and /requests/new sits inside
 * /requests — so this one also has to draw the request form there, or the table flashes first.
 */
export default function Loading() {
  const pathname = usePathname();
  if (pathname === "/requests/new") return <NewRequestSkeleton />;
  return <TablePageSkeleton name="requests" action="header" filters={4} columns={6} rows={5} />;
}
