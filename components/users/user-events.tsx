"use client";

import { History } from "lucide-react";
import { EmptyState } from "@/components/leave/empty-state";
import { SortableTable, type Column } from "@/components/table/sortable-table";
import type { TableNav } from "@/components/table/table-nav";
import { ROLE_LABEL } from "@/lib/auth/roles";
import type { Role } from "@/lib/data/types";
import { formatDateTime } from "@/lib/format";
import type { UserAdminEvent } from "@/lib/users/types";

/** What the change was, in words (TASK-043, AC4). */
function describe(e: UserAdminEvent): string {
  switch (e.action) {
    case "created":
      return "Added";
    case "role_changed":
      return `Role: ${ROLE_LABEL[e.oldValue as Role] ?? e.oldValue} → ${ROLE_LABEL[e.newValue as Role] ?? e.newValue}`;
    case "manager_changed":
      return "Manager changed";
    case "deactivated":
      return "Deactivated";
    case "reactivated":
      return "Reactivated";
    case "name_changed":
      return `Name: ${String(e.oldValue)} → ${String(e.newValue)}`;
    case "email_changed":
      return `Email: ${String(e.oldValue)} → ${String(e.newValue)}`;
    case "photo_changed":
      return "Profile photo changed";
    case "photo_removed":
      return "Profile photo removed";
    case "mfa_enrolled":
      return "Authenticator app added";
    case "mfa_removed":
      return "Authenticator app removed";
    case "mfa_reset":
      return "Two-step verification reset";
  }
}

/** TASK-043 (AC4) — who changed whom, how, when (newest first). Shared by /users and /audit; /users passes `nav` (TASK-073). */
export function UserEvents({
  events,
  title = "Recent user changes",
  className = "mt-10",
  nav,
  before,
  after,
}: {
  events: UserAdminEvent[];
  title?: string;
  className?: string;
  nav?: TableNav;
  /** Notices and sorting above the list, paging below it. */
  before?: React.ReactNode;
  after?: React.ReactNode;
}) {
  const headingId = title.toLowerCase().replace(/\W+/g, "-");
  const columns: Column<UserAdminEvent>[] = [
    { id: "when", header: "When", cell: (e) => formatDateTime(e.occurredAt) },
    { id: "person", header: "Person", className: "font-medium", cell: (e) => e.userName },
    {
      id: "change",
      header: "Change",
      className: "break-words whitespace-normal",
      cell: (e) => (
        <>
          {describe(e)}
          {e.reason ? (
            <span className="block text-muted-foreground">Reason: {e.reason}</span>
          ) : null}
        </>
      ),
    },
    { id: "by", header: "By", cell: (e) => e.actorName ?? "System" },
  ];

  return (
    <section aria-labelledby={headingId} className={`flex flex-col gap-3 ${className}`}>
      <h2 id={headingId} className="text-lg font-semibold">
        {title}
      </h2>
      {before}
      {events.length === 0 ? (
        <EmptyState
          icon={History}
          title="No changes yet"
          description="Every change to a person's role, manager, status, name, email, photo or two-step verification is recorded here."
        />
      ) : (
        <>
          <ul aria-label="User changes" className={`flex flex-col gap-2 ${nav ? "md:hidden" : ""}`}>
            {events.map((e) => (
              <li key={e.id} className="rounded-lg border bg-card p-3 text-sm shadow-xs">
                <p className="font-medium">{e.userName}</p>
                <p className="break-words">{describe(e)}</p>
                {e.reason ? (
                  <p className="break-words text-muted-foreground">Reason: {e.reason}</p>
                ) : null}
                <p className="text-xs text-muted-foreground">
                  {e.actorName ?? "System"} · {formatDateTime(e.occurredAt)}
                </p>
              </li>
            ))}
          </ul>
          {nav ? (
            <div className="hidden rounded-lg border bg-card shadow-xs md:block">
              <SortableTable label="User changes" columns={columns} rows={events} nav={nav} />
            </div>
          ) : null}
        </>
      )}
      {after}
    </section>
  );
}
