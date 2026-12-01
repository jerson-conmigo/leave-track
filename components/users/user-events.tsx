import { History } from "lucide-react";
import { EmptyState } from "@/components/leave/empty-state";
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

/** TASK-043 (AC4) — who changed whom, how, when (newest first). Shared by /users and /audit. */
export function UserEvents({
  events,
  title = "Recent user changes",
  className = "mt-10",
}: {
  events: UserAdminEvent[];
  title?: string;
  className?: string;
}) {
  const headingId = title.toLowerCase().replace(/\W+/g, "-");
  return (
    <section aria-labelledby={headingId} className={`flex flex-col gap-3 ${className}`}>
      <h2 id={headingId} className="text-lg font-semibold">
        {title}
      </h2>
      {events.length === 0 ? (
        <EmptyState
          icon={History}
          title="No changes yet"
          description="Every change to a person's role, manager, status, name, email, photo or two-step verification is recorded here."
        />
      ) : (
        <ul aria-label="User changes" className="flex flex-col gap-2">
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
      )}
    </section>
  );
}
