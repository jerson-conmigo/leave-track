"use client";

import { SortableTable, type Column } from "@/components/table/sortable-table";
import type { TableNav } from "@/components/table/table-nav";
import { ScrollText, Send } from "lucide-react";
import { EmptyState } from "@/components/leave/empty-state";
import { LeaveTypeBadge } from "@/components/leave/leave-type-badge";
import { StatusBadge } from "@/components/leave/status-badge";
import { Badge } from "@/components/ui/badge";
import type { AuditAction, AuditEntryView } from "@/lib/data/types";
import { formatDateRange, formatDateTime, formatDays } from "@/lib/format";

function ActionBadge({ action, requestDecided }: { action: AuditAction; requestDecided: boolean }) {
  if (action === "submitted") {
    return (
      <Badge variant="secondary" className="font-medium">
        <Send aria-hidden />
        Submitted
      </Badge>
    );
  }
  return <StatusBadge status={action} withdrawn={!requestDecided} />;
}

/** Decision history (US-05). Rows come from audit_log; soft-deleted requests are excluded upstream. */
const COLUMNS: Column<AuditEntryView>[] = [
  {
    id: "when",
    header: "When",
    className: "text-sm text-muted-foreground",
    cell: (e) => <time dateTime={e.occurredAt}>{formatDateTime(e.occurredAt)}</time>,
  },
  {
    id: "action",
    header: "Action",
    cell: (e) => <ActionBadge action={e.action} requestDecided={e.requestDecided} />,
  },
  { id: "employee", header: "Employee", className: "font-medium", cell: (e) => e.employeeName },
  {
    id: "type",
    header: "Request",
    cell: (e) => (
      <div className="flex items-center gap-2">
        <LeaveTypeBadge type={e.leaveType} />
        <span className="text-sm">
          {formatDateRange(e.startDate, e.endDate)}{" "}
          <span className="text-muted-foreground">({formatDays(e.days)})</span>
        </span>
      </div>
    ),
  },
  { id: "by", header: "By", cell: (e) => e.actorName },
];

export function AuditTable({ entries, nav }: { entries: AuditEntryView[]; nav?: TableNav }) {
  if (entries.length === 0) {
    return (
      <EmptyState
        icon={ScrollText}
        title="No matching records"
        description="Try a different employee or widen the date range."
      />
    );
  }

  return (
    <>
      <p className="mb-3 text-sm text-muted-foreground" aria-live="polite">
        {entries.length} {entries.length === 1 ? "record" : "records"} on this page
      </p>

      <ul aria-label="Audit records" className="flex flex-col gap-3 md:hidden">
        {entries.map((e) => (
          <li key={e.id} className="rounded-lg border bg-card p-4 shadow-xs">
            <div className="flex items-start justify-between gap-3">
              <ActionBadge action={e.action} requestDecided={e.requestDecided} />
              <time className="text-right text-xs text-muted-foreground" dateTime={e.occurredAt}>
                {formatDateTime(e.occurredAt)}
              </time>
            </div>
            <p className="mt-3 font-medium">{e.employeeName}</p>
            <div className="mt-1 flex flex-wrap items-center gap-2 text-sm">
              <LeaveTypeBadge type={e.leaveType} />
              <span>{formatDateRange(e.startDate, e.endDate)}</span>
              <span className="text-muted-foreground">· {formatDays(e.days)}</span>
            </div>
            <p className="mt-2 text-xs text-muted-foreground">By {e.actorName}</p>
          </li>
        ))}
      </ul>

      <div className="hidden rounded-lg border bg-card shadow-xs md:block">
        <SortableTable label="Audit records" columns={COLUMNS} rows={entries} nav={nav} />
      </div>
    </>
  );
}
