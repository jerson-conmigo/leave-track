"use client";

import { SortableTable, type Column } from "@/components/table/sortable-table";
import type { TableNav } from "@/components/table/table-nav";
import { CalendarPlus, ListChecks, TriangleAlert } from "lucide-react";
import Link from "next/link";
import { EmptyState } from "@/components/leave/empty-state";
import { LeaveTypeBadge } from "@/components/leave/leave-type-badge";
import { CancelRequestButton } from "@/components/leave/cancel-request-button";
import { StatusBadge } from "@/components/leave/status-badge";
import { Button } from "@/components/ui/button";
import type { ActionResult, LeaveRequestView } from "@/lib/data/types";
import { formatDateRange, formatDays, formatTimestampDate } from "@/lib/format";

type RequestListProps = {
  requests: LeaveRequestView[];
  /** TASK-028: server action to withdraw / cancel; when omitted, no buttons are shown. */
  onCancel?: (requestId: string) => Promise<ActionResult>;
  /** Accessible name for the list/table. */
  label?: string;
  emptyTitle?: string;
  emptyDescription?: string;
  /** TASK-050: replaces the "New request" button in the empty state (e.g. when filtered). */
  emptyAction?: React.ReactNode;
  /** TASK-036: approved requests whose approval took the balance below zero — annotated. */
  overdrawnIds?: ReadonlySet<string>;
  /** TASK-072: sortable headers (the My requests screen). */
  nav?: TableNav;
};

/** TASK-036 — the overdrawn-approval note, linking to the resolution on /balance. */
function OverdrawnNote() {
  return (
    <p className="mt-2 flex flex-wrap items-center gap-x-1.5 text-xs text-status-rejected-foreground">
      <TriangleAlert aria-hidden className="size-3.5 shrink-0" />
      <span>This approval took your balance below zero.</span>
      <Link
        href="/balance"
        className="inline-flex min-h-11 items-center font-medium text-primary underline-offset-4 hover:underline md:min-h-0"
      >
        See resolution
      </Link>
    </p>
  );
}

/** An employee's own requests: stacked cards below xl, a table from xl up (TASK-074: 7 columns overflow sooner at 200% text). */
export function RequestList({
  requests,
  onCancel,
  label = "My leave requests",
  emptyTitle = "No leave requests yet",
  emptyDescription = "When you request time off, it shows up here with its approval status.",
  overdrawnIds,
  emptyAction,
  nav,
}: RequestListProps) {
  if (requests.length === 0) {
    return (
      <EmptyState
        icon={ListChecks}
        title={emptyTitle}
        description={emptyDescription}
        action={
          emptyAction !== undefined ? (
            emptyAction
          ) : (
            <Button asChild>
              <Link href="/requests/new">
                <CalendarPlus aria-hidden />
                New request
              </Link>
            </Button>
          )
        }
      />
    );
  }

  const columns: Column<LeaveRequestView>[] = [
    { id: "type", header: "Type", cell: (r) => <LeaveTypeBadge type={r.leaveType} /> },
    {
      id: "start",
      header: "Dates",
      className: "font-medium",
      cell: (r) => formatDateRange(r.startDate, r.endDate),
    },
    { id: "days", header: "Days", className: "text-right tabular-nums", cell: (r) => r.days },
    {
      id: "reason",
      header: "Reason",
      className: "max-w-64 truncate",
      cell: (r) => <span title={r.reason}>{r.reason}</span>,
    },
    {
      id: "status",
      header: "Status",
      cell: (r) => (
        <>
          <StatusBadge status={r.status} withdrawn={r.decidedAt === null} />
          {overdrawnIds?.has(r.id) ? <OverdrawnNote /> : null}
        </>
      ),
    },
    {
      id: "approver",
      header: "Approver",
      className: "text-muted-foreground",
      cell: (r) =>
        r.status === "pending" && r.awaiting ? `Awaiting ${r.awaiting}` : (r.decidedByName ?? "—"),
    },
    // Only where the list can be sorted (not the dashboard).
    ...(nav
      ? [
          {
            id: "created",
            header: "Requested",
            className: "text-sm text-muted-foreground",
            cell: (r: LeaveRequestView) => formatTimestampDate(r.createdAt),
          },
        ]
      : []),
    ...(onCancel
      ? [
          {
            id: "actions",
            header: <span className="sr-only">Actions</span>,
            className: "text-right",
            cell: (r: LeaveRequestView) =>
              r.cancellable ? <CancelRequestButton request={r} onCancel={onCancel} /> : null,
          },
        ]
      : []),
  ];

  return (
    <>
      <ul aria-label={label} className="flex flex-col gap-3 xl:hidden">
        {requests.map((r) => (
          <li key={r.id} className="min-w-0 rounded-lg border bg-card p-4 shadow-xs">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <LeaveTypeBadge type={r.leaveType} />
              <StatusBadge status={r.status} withdrawn={r.decidedAt === null} />
            </div>
            <p className="mt-3 font-medium break-words">
              {formatDateRange(r.startDate, r.endDate)}
            </p>
            <p className="text-sm text-muted-foreground">{formatDays(r.days)}</p>
            <p className="mt-2 text-sm break-words">{r.reason}</p>
            <p className="mt-3 text-xs break-words text-muted-foreground">
              Requested {formatTimestampDate(r.createdAt)}
              {r.decidedByName && r.decidedAt
                ? ` · ${r.status === "approved" ? "Approved" : "Rejected"} by ${r.decidedByName}`
                : ""}
              {r.status === "pending" && r.awaiting ? ` · Awaiting ${r.awaiting}` : ""}
            </p>
            {overdrawnIds?.has(r.id) ? <OverdrawnNote /> : null}
            {onCancel && r.cancellable ? (
              <div className="mt-3">
                <CancelRequestButton request={r} onCancel={onCancel} />
              </div>
            ) : null}
          </li>
        ))}
      </ul>

      <div className="hidden rounded-lg border bg-card shadow-xs xl:block">
        <SortableTable label={label} columns={columns} rows={requests} nav={nav} />
      </div>
    </>
  );
}
