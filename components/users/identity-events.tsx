"use client";

import { History } from "lucide-react";
import { EmptyState } from "@/components/leave/empty-state";
import { SortableTable, type Column } from "@/components/table/sortable-table";
import type { TableNav } from "@/components/table/table-nav";
import { formatDateTime } from "@/lib/format";
import type {
  IdentityChangeEventAction,
  IdentityChangeEventView,
} from "@/lib/identity-changes/types";

const ACTION: Record<IdentityChangeEventAction, string> = {
  requested: "Requested",
  approved: "Approved",
  rejected: "Rejected",
  cancelled: "Cancelled",
  confirmation_sent: "Confirmation link sent",
  confirmed: "New address confirmed",
  applied: "Approved and applied",
  expired: "Expired (not confirmed in 7 days)",
};

const kindLabel = (e: IdentityChangeEventView) =>
  e.kind === "email" ? "Email change" : "Name change";

/** TASK-045 (AC7) — every step of every name / email change request, newest first (/audit). */
export function IdentityEvents({
  events,
  nav,
  before,
  after,
}: {
  events: IdentityChangeEventView[];
  nav: TableNav;
  /** Notices and sorting above the list, paging below it. */
  before?: React.ReactNode;
  after?: React.ReactNode;
}) {
  const columns: Column<IdentityChangeEventView>[] = [
    { id: "when", header: "When", cell: (e) => formatDateTime(e.occurredAt) },
    { id: "person", header: "Person", className: "font-medium", cell: (e) => e.employeeName },
    { id: "kind", header: "Change", cell: (e) => kindLabel(e) },
    {
      id: "action",
      header: "Action",
      className: "break-words whitespace-normal",
      cell: (e) => (
        <>
          {ACTION[e.action]}
          {e.reason ? (
            <span className="block text-muted-foreground">Reason: {e.reason}</span>
          ) : null}
        </>
      ),
    },
    { id: "by", header: "By", cell: (e) => e.actorName ?? "System" },
  ];

  return (
    <section aria-labelledby="identity-events" className="flex flex-col gap-3">
      <h2 id="identity-events" className="text-lg font-semibold">
        Identity changes
      </h2>
      {before}
      {events.length === 0 ? (
        <EmptyState
          icon={History}
          title="No name or email change requests yet"
          description="Every request, decision and confirmation is recorded here."
        />
      ) : (
        <>
          <ul aria-label="Identity changes" className="flex flex-col gap-2 md:hidden">
            {events.map((e) => (
              <li key={e.id} className="rounded-lg border bg-card p-3 text-sm shadow-xs">
                <p className="font-medium">
                  {e.employeeName} · {kindLabel(e)}
                </p>
                <p>{ACTION[e.action]}</p>
                {e.reason ? (
                  <p className="break-words text-muted-foreground">Reason: {e.reason}</p>
                ) : null}
                <p className="text-xs text-muted-foreground">
                  {e.actorName ?? "System"} · {formatDateTime(e.occurredAt)}
                </p>
              </li>
            ))}
          </ul>
          <div className="hidden rounded-lg border bg-card shadow-xs md:block">
            <SortableTable label="Identity changes" columns={columns} rows={events} nav={nav} />
          </div>
        </>
      )}
      {after}
    </section>
  );
}
