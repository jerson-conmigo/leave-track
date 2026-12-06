import { Ban, CircleCheck, CircleX, Clock, type LucideIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { RequestStatus } from "@/lib/data/types";
import { cn } from "@/lib/utils";

const STATUS_META: Record<RequestStatus, { label: string; icon: LucideIcon; className: string }> = {
  pending: {
    label: "Pending",
    icon: Clock,
    className: "bg-status-pending text-status-pending-foreground",
  },
  approved: {
    label: "Approved",
    icon: CircleCheck,
    className: "bg-status-approved text-status-approved-foreground",
  },
  rejected: {
    label: "Rejected",
    icon: CircleX,
    className: "bg-status-rejected text-status-rejected-foreground",
  },
  // TASK-028: approved leave cancelled before it started ("Withdrawn" when it was still pending).
  cancelled: {
    label: "Cancelled",
    icon: Ban,
    className: "bg-status-cancelled text-status-cancelled-foreground",
  },
};

/**
 * Request status — icon + text, never color alone. TASK-062 (AC4): a `cancelled` request that
 * was never decided was WITHDRAWN by the employee while pending; one approved first was CANCELLED.
 * The stored status is `cancelled` either way — `withdrawn` only changes the words shown.
 */
export function StatusBadge({
  status,
  withdrawn = false,
  className,
}: {
  status: RequestStatus;
  withdrawn?: boolean;
  className?: string;
}) {
  const { icon: Icon, className: tone } = STATUS_META[status];
  const label = status === "cancelled" && withdrawn ? "Withdrawn" : STATUS_META[status].label;
  return (
    <Badge variant="outline" className={cn("border-transparent font-medium", tone, className)}>
      <Icon aria-hidden />
      {label}
    </Badge>
  );
}
