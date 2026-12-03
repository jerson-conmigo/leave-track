import { Scale } from "lucide-react";
import { EmptyState } from "@/components/leave/empty-state";
import { LeaveTypeBadge } from "@/components/leave/leave-type-badge";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatDateTime, formatDays, formatMonth } from "@/lib/format";
import type { ResolutionEventAction, ResolutionEventView } from "@/lib/resolutions/types";

const ACTION_LABEL: Record<ResolutionEventAction, string> = {
  proposed: "Proposed",
  accepted: "Accepted",
  declined: "Declined",
  expired: "Expired",
  withdrawn: "Withdrawn",
  superseded: "Superseded",
  finalized: "Final decision",
  recovery_applied: "Recovery deducted",
  reminder_sent: "Reminder sent",
};

/** What changed, in words: the split (proposed / applied) or the month's deduction. */
export function eventAmounts(e: ResolutionEventView): string {
  if (e.action === "recovery_applied" && e.deductedDays !== null) {
    return `${formatDays(e.deductedDays)} deducted${e.period ? ` for ${formatMonth(e.period)}` : ""}`;
  }
  const parts = [
    e.unpaidDays ? `${formatDays(e.unpaidDays)} to Unpaid` : null,
    e.recoveryDays ? `${formatDays(e.recoveryDays)} to recover` : null,
  ].filter(Boolean);
  return parts.length > 0 ? parts.join(", ") : "—";
}

function balanceChange(e: ResolutionEventView): string | null {
  if (e.balanceBefore === null || e.balanceAfter === null) return null;
  if (e.balanceBefore === e.balanceAfter) return `Balance ${formatDays(e.balanceAfter)}`;
  return `Balance ${formatDays(e.balanceBefore)} → ${formatDays(e.balanceAfter)}`;
}

const actor = (e: ResolutionEventView) => e.actorName ?? "System";

/**
 * TASK-036 (AC2) — every negative-balance resolution step for HR: who (or System), what,
 * the amounts and the reason. Cards below md, a table from md up (like AuditTable).
 */
export function ResolutionEventTable({ events }: { events: ResolutionEventView[] }) {
  if (events.length === 0) {
    return (
      <EmptyState
        icon={Scale}
        title="No resolution events"
        description="Proposals, responses and recovery deductions appear here."
      />
    );
  }

  return (
    <>
      <p className="mb-3 text-sm text-muted-foreground">
        {events.length} {events.length === 1 ? "event" : "events"} on this page
      </p>

      <ul aria-label="Resolution events" className="flex flex-col gap-3 md:hidden">
        {events.map((e) => (
          <li key={e.id} className="rounded-lg border bg-card p-4 shadow-xs">
            <div className="flex items-start justify-between gap-3">
              <Badge variant="secondary" className="font-medium">
                {ACTION_LABEL[e.action]}
              </Badge>
              <time className="text-right text-xs text-muted-foreground" dateTime={e.occurredAt}>
                {formatDateTime(e.occurredAt)}
              </time>
            </div>
            <p className="mt-3 font-medium">{e.employeeName}</p>
            <div className="mt-1 flex flex-wrap items-center gap-2 text-sm">
              <LeaveTypeBadge type={e.leaveType} />
              <span>{eventAmounts(e)}</span>
            </div>
            {balanceChange(e) ? (
              <p className="mt-1 text-sm text-muted-foreground">{balanceChange(e)}</p>
            ) : null}
            {e.reason ? <p className="mt-2 text-sm break-words">Reason: {e.reason}</p> : null}
            <p className="mt-2 text-xs text-muted-foreground">By {actor(e)}</p>
          </li>
        ))}
      </ul>

      <div className="hidden rounded-lg border bg-card shadow-xs md:block">
        <Table aria-label="Resolution events">
          <TableHeader>
            <TableRow>
              <TableHead>When</TableHead>
              <TableHead>Action</TableHead>
              <TableHead>Employee</TableHead>
              <TableHead>Amounts</TableHead>
              <TableHead>Reason</TableHead>
              <TableHead>By</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {events.map((e) => (
              <TableRow key={e.id}>
                <TableCell className="text-sm text-muted-foreground">
                  <time dateTime={e.occurredAt}>{formatDateTime(e.occurredAt)}</time>
                </TableCell>
                <TableCell>
                  <Badge variant="secondary" className="font-medium">
                    {ACTION_LABEL[e.action]}
                  </Badge>
                </TableCell>
                <TableCell className="font-medium">{e.employeeName}</TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <LeaveTypeBadge type={e.leaveType} />
                    <span className="text-sm">{eventAmounts(e)}</span>
                  </div>
                  {balanceChange(e) ? (
                    <p className="mt-1 text-xs text-muted-foreground">{balanceChange(e)}</p>
                  ) : null}
                </TableCell>
                <TableCell className="max-w-64 text-sm break-words whitespace-normal">
                  {e.reason ?? "—"}
                </TableCell>
                <TableCell>{actor(e)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </>
  );
}
