import { History } from "lucide-react";
import { EmptyState } from "@/components/leave/empty-state";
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

/** TASK-045 (AC7) — every step of every name / email change request, newest first (/audit). */
export function IdentityEvents({ events }: { events: IdentityChangeEventView[] }) {
  return (
    <section aria-labelledby="identity-events" className="flex flex-col gap-3">
      <h2 id="identity-events" className="text-lg font-semibold">
        Identity changes
      </h2>
      {events.length === 0 ? (
        <EmptyState
          icon={History}
          title="No name or email change requests yet"
          description="Every request, decision and confirmation is recorded here."
        />
      ) : (
        <ul aria-label="Identity changes" className="flex flex-col gap-2">
          {events.map((e) => (
            <li key={e.id} className="rounded-lg border bg-card p-3 text-sm shadow-xs">
              <p className="font-medium">
                {e.employeeName} · {e.kind === "email" ? "Email change" : "Name change"}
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
      )}
    </section>
  );
}
