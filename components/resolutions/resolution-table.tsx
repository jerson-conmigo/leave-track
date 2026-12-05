"use client";

import { Scale } from "lucide-react";
import { EmptyState } from "@/components/leave/empty-state";
import { LeaveTypeBadge } from "@/components/leave/leave-type-badge";
import { SortableTable, type Column } from "@/components/table/sortable-table";
import type { TableNav } from "@/components/table/table-nav";
import { formatDays, formatMonth, formatTimestampDate } from "@/lib/format";
import type { ResolutionStatus, ResolutionView } from "@/lib/resolutions/types";

const STATUS_LABEL: Record<ResolutionStatus, string> = {
  proposed: "Awaiting employee",
  accepted: "Accepted",
  declined: "Declined",
  expired: "Expired",
  withdrawn: "Withdrawn",
  superseded: "Superseded",
  finalized: "Finalized",
};

function plan(r: ResolutionView): string {
  const parts = [
    r.unpaidDays > 0 ? `${formatDays(r.unpaidDays)} unpaid` : null,
    r.recoveryDays > 0 && r.monthlyDeduction !== null && r.recoveryStartPeriod
      ? `${formatDays(r.recoveryDays)} recovered (${formatDays(r.monthlyDeduction)}/mo from ${formatMonth(r.recoveryStartPeriod)})`
      : null,
  ];
  return parts.filter(Boolean).join(" + ");
}

/** A read-only list of resolutions for one tab (status always as text, never colour alone). */
export function ResolutionTable({
  resolutions,
  label,
  empty,
  nav,
}: {
  resolutions: ResolutionView[];
  label: string;
  empty: string;
  nav: TableNav;
}) {
  if (resolutions.length === 0) {
    return <EmptyState icon={Scale} title={empty} description="Nothing to show in this tab yet." />;
  }
  const columns: Column<ResolutionView>[] = [
    { id: "employee", header: "Employee", className: "font-medium", cell: (r) => r.userName },
    { id: "type", header: "Leave type", cell: (r) => <LeaveTypeBadge type={r.leaveType} /> },
    { id: "plan", header: "Proposal", className: "whitespace-normal", cell: plan },
    { id: "status", header: "Status", cell: (r) => STATUS_LABEL[r.status] },
    {
      id: "proposed",
      header: "Proposed",
      className: "tabular-nums",
      cell: (r) => formatTimestampDate(r.proposedAt),
    },
    {
      id: "respond",
      header: "Respond by",
      className: "tabular-nums",
      cell: (r) => formatTimestampDate(r.respondBy),
    },
  ];

  return (
    <>
      <ul aria-label={label} className="flex flex-col gap-3 md:hidden">
        {resolutions.map((r) => (
          <li key={r.id} className="flex flex-col gap-2 rounded-lg border bg-card p-4 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="min-w-0 font-medium break-words">{r.userName}</p>
              <LeaveTypeBadge type={r.leaveType} />
            </div>
            <p className="text-sm">{plan(r)}</p>
            <p className="text-xs text-muted-foreground">
              {STATUS_LABEL[r.status]} · respond by {formatTimestampDate(r.respondBy)} · by{" "}
              {r.proposedByName}
            </p>
          </li>
        ))}
      </ul>
      <div className="hidden rounded-lg border bg-card shadow-xs md:block">
        <SortableTable label={label} columns={columns} rows={resolutions} nav={nav} />
      </div>
    </>
  );
}
