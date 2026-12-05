import type { LeaveRequest, LeaveRequestView, LeaveTypeName } from "@/lib/data/types";
import { todayUtc } from "@/lib/data/dates";

/** Row → view model shared by every repository and the submit service. */
export function toRequestView(
  r: Pick<
    LeaveRequest,
    "id" | "startDate" | "endDate" | "reason" | "status" | "createdAt" | "decidedAt" | "days"
  >,
  leaveType: LeaveTypeName,
  decidedByName: string | null,
  /** TASK-026: who a PENDING request is waiting for (approver_label); ignored once decided. */
  awaiting: string | null,
): LeaveRequestView {
  return {
    id: r.id,
    leaveType,
    startDate: r.startDate,
    endDate: r.endDate,
    days: r.days, // TASK-038: the count stored at submission
    reason: r.reason,
    status: r.status,
    createdAt: r.createdAt,
    decidedAt: r.decidedAt,
    decidedByName,
    awaiting: r.status === "pending" ? awaiting : null,
    // TASK-028: pending can be withdrawn; approved can be cancelled until its first day (UTC).
    cancellable: r.status === "pending" || (r.status === "approved" && r.startDate > todayUtc()),
  };
}
