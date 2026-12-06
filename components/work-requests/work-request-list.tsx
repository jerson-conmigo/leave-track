"use client";

import { BriefcaseBusiness, CircleAlert, History, Loader2, TriangleAlert } from "lucide-react";
import { useEffect, useId, useState } from "react";
import { toast } from "sonner";
import {
  cancelWorkRequestAction,
  decideWorkRequestAction,
  workRequestHistoryAction,
} from "@/app/(app)/work-requests/actions";
import { EmptyState } from "@/components/leave/empty-state";
import { StatusBadge } from "@/components/leave/status-badge";
import { SortableTable, type Column } from "@/components/table/sortable-table";
import type { TableNav } from "@/components/table/table-nav";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { WORK_CLASSIFICATION_LABEL } from "@/lib/calendar/classify";
import {
  formatDate,
  formatDateRange,
  formatDateTime,
  formatDayNumber,
  formatDays,
} from "@/lib/format";
import {
  WORK_COMPENSATION_LABEL,
  type WorkRequestEventView,
  type WorkRequestView,
} from "@/lib/work-requests/types";

type Mode = "mine" | "approve" | "hr";

const hoursText = (h: number) => `${formatDayNumber(h)} ${h === 1 ? "hour" : "hours"}`;

function outcomeText(w: WorkRequestView): string | null {
  if (w.status !== "approved") return null;
  if (w.compensation === "cto") return `${formatDays(w.ctoDays ?? 0)} of CTO credited`;
  if (!w.payroll) return "Sent to payroll";
  return w.payroll.status === "processed"
    ? `Done in payroll${w.payroll.payrollReference ? ` (${w.payroll.payrollReference})` : ""}`
    : "Approved — HR/payroll will arrange your pay";
}

/**
 * TASK-060 (PRD R-12) — for approvers and HR: the employee has live leave whose calendar range
 * covers this work date. NON-BLOCKING: conflicts are matched on charged (business) days only, so
 * a weekend / holiday inside a leave is allowed — this tells the approver anyway.
 */
function LeaveCoverWarning({ w }: { w: WorkRequestView }) {
  const c = w.coveringLeave;
  if (!c) return null;
  return (
    <p
      role="status"
      className="flex items-start gap-2 rounded-md border border-status-pending-foreground/30 bg-status-pending px-3 py-2 text-xs text-status-pending-foreground"
    >
      <TriangleAlert className="mt-0.5 size-3.5 shrink-0" aria-hidden />
      <span>
        <span className="font-medium">Leave overlap: </span>
        {w.employeeName} has {c.status} {c.leaveType} leave (
        {formatDateRange(c.startDate, c.endDate)}) covering this date. It isn&apos;t blocked because
        weekends and holidays aren&apos;t charged as leave.
        {w.hasException ? " HR has recorded an exception for this date." : ""}
      </span>
    </p>
  );
}

const EVENT_LABEL: Record<WorkRequestEventView["action"], string> = {
  submitted: "Submitted",
  approved: "Approved",
  rejected: "Rejected",
  cancelled: "Withdrawn",
  payroll_processed: "Done in payroll",
  conflict_exception: "Leave conflict: HR exception recorded", // TASK-060
};

/**
 * TASK-038 Phase B — work requests: the employee's own ("mine": withdraw while pending), the
 * approver's queue ("approve": approve / reject with a reason), or HR's oversight ("hr",
 * read-only). Every row has its history. Cards below md, a table from md up.
 */
export function WorkRequestList({
  requests,
  mode,
  nav,
}: {
  requests: WorkRequestView[];
  mode: Mode;
  /** Paged lists (My work requests, Payroll); the approval queue has none. */
  nav?: TableNav;
}) {
  const [history, setHistory] = useState<WorkRequestView | null>(null);
  const [deciding, setDeciding] = useState<{
    w: WorkRequestView;
    kind: "approve" | "reject";
  } | null>(null);
  const [trigger, setTrigger] = useState<HTMLElement | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  if (requests.length === 0) {
    return (
      <EmptyState
        icon={BriefcaseBusiness}
        title={mode === "approve" ? "No work requests waiting" : "No work requests yet"}
        description={
          mode === "mine"
            ? "If you work on a weekend, rest day or holiday, request CTO or cash compensation above."
            : "Holiday and rest day work requests appear here."
        }
      />
    );
  }

  async function withdraw(w: WorkRequestView) {
    setBusy(w.id);
    const r = await cancelWorkRequestAction(w.id);
    setBusy(null);
    if (r.success) toast.success("Work request withdrawn");
    else toast.error(r.error.message);
  }

  const who = (w: WorkRequestView) => `${w.employeeName}, ${formatDate(w.workDate)}`;
  const actions = (w: WorkRequestView) => (
    <div className="flex flex-wrap gap-2">
      {mode === "approve" && w.status === "pending" ? (
        <>
          <Button
            size="sm"
            className="min-h-11 md:min-h-8"
            aria-label={`Approve work request: ${who(w)}`}
            onClick={(e) => {
              setTrigger(e.currentTarget);
              setDeciding({ w, kind: "approve" });
            }}
          >
            Approve
          </Button>
          <Button
            size="sm"
            variant="outline"
            className="min-h-11 md:min-h-8"
            aria-label={`Reject work request: ${who(w)}`}
            onClick={(e) => {
              setTrigger(e.currentTarget);
              setDeciding({ w, kind: "reject" });
            }}
          >
            Reject
          </Button>
        </>
      ) : null}
      {mode === "mine" && w.status === "pending" ? (
        <Button
          size="sm"
          variant="outline"
          className="min-h-11 md:min-h-8"
          disabled={busy !== null}
          aria-label={`Withdraw work request for ${formatDate(w.workDate)}`}
          onClick={() => withdraw(w)}
        >
          {busy === w.id ? <Loader2 className="animate-spin" aria-hidden /> : null}
          Withdraw
        </Button>
      ) : null}
      <Button
        size="sm"
        variant="ghost"
        className="min-h-11 md:min-h-8"
        aria-label={`History of work request: ${who(w)}`}
        onClick={(e) => {
          setTrigger(e.currentTarget);
          setHistory(w);
        }}
      >
        <History aria-hidden />
        History
      </Button>
    </div>
  );

  const columns: Column<WorkRequestView>[] = [
    ...(mode !== "mine"
      ? [
          {
            id: "employee",
            header: "Employee",
            className: "font-medium align-top",
            cell: (w: WorkRequestView) => w.employeeName,
          },
        ]
      : []),
    {
      id: "worked",
      header: "Worked",
      className: "align-top whitespace-normal",
      cell: (w) => (
        <>
          {formatDate(w.workDate)}
          <p className="text-xs text-muted-foreground">{hoursText(w.hours)}</p>
          {mode !== "mine" && w.coveringLeave ? (
            <div className="mt-2 max-w-xs">
              <LeaveCoverWarning w={w} />
            </div>
          ) : null}
        </>
      ),
    },
    {
      id: "day",
      header: "Day type",
      className: "align-top",
      cell: (w) => (
        <>
          {WORK_CLASSIFICATION_LABEL[w.classification]}
          {w.holidayName ? <p className="text-xs text-muted-foreground">{w.holidayName}</p> : null}
        </>
      ),
    },
    {
      id: "compensation",
      header: "Compensation",
      className: "align-top whitespace-normal",
      cell: (w) => (
        <>
          {WORK_COMPENSATION_LABEL[w.compensation]}
          {outcomeText(w) ? (
            <p className="text-xs text-muted-foreground">{outcomeText(w)}</p>
          ) : null}
        </>
      ),
    },
    {
      id: "status",
      header: "Status",
      className: "align-top",
      cell: (w) => <StatusBadge status={w.status} withdrawn />,
    },
    // Only where the list can be sorted.
    ...(nav
      ? [
          {
            id: "requested",
            header: "Requested",
            className: "align-top text-sm text-muted-foreground",
            cell: (w: WorkRequestView) => formatDateTime(w.createdAt),
          },
        ]
      : []),
    {
      id: "actions",
      header: <span className="sr-only">Actions</span>,
      className: "align-top whitespace-normal",
      cell: actions,
    },
  ];

  return (
    <>
      <ul aria-label="Work requests" className="flex flex-col gap-3 md:hidden">
        {requests.map((w) => (
          <li key={w.id} className="flex flex-col gap-2 rounded-lg border bg-card p-4 shadow-xs">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                {mode !== "mine" ? <p className="font-medium">{w.employeeName}</p> : null}
                <p className={mode === "mine" ? "font-medium" : "text-sm"}>
                  {formatDate(w.workDate)} · {hoursText(w.hours)}
                </p>
              </div>
              <StatusBadge status={w.status} withdrawn />
            </div>
            <div className="flex flex-wrap gap-2 text-sm">
              <Badge variant="secondary">{WORK_CLASSIFICATION_LABEL[w.classification]}</Badge>
              <span>{WORK_COMPENSATION_LABEL[w.compensation]}</span>
            </div>
            {w.holidayName ? (
              <p className="text-xs text-muted-foreground">{w.holidayName}</p>
            ) : null}
            <p className="text-sm break-words">{w.reason}</p>
            {outcomeText(w) ? <p className="text-sm font-medium">{outcomeText(w)}</p> : null}
            {w.decisionReason ? (
              <p className="text-sm text-muted-foreground">Reason: {w.decisionReason}</p>
            ) : null}
            {mode !== "mine" ? <LeaveCoverWarning w={w} /> : null}
            {actions(w)}
          </li>
        ))}
      </ul>

      <div className="hidden rounded-lg border bg-card shadow-xs md:block">
        <SortableTable label="Work requests" columns={columns} rows={requests} nav={nav} />
      </div>

      {history ? (
        <HistoryDialog request={history} onClose={() => setHistory(null)} returnFocusTo={trigger} />
      ) : null}
      {deciding ? (
        <DecisionDialog
          key={`${deciding.w.id}:${deciding.kind}`}
          request={deciding.w}
          kind={deciding.kind}
          onClose={() => setDeciding(null)}
          returnFocusTo={trigger}
        />
      ) : null}
    </>
  );
}

function returnFocus(target: HTMLElement | null | undefined) {
  return (event: Event) => {
    event.preventDefault();
    (target?.isConnected ? target : document.getElementById("main"))?.focus();
  };
}

function HistoryDialog({
  request,
  onClose,
  returnFocusTo,
}: {
  request: WorkRequestView;
  onClose: () => void;
  returnFocusTo: HTMLElement | null;
}) {
  const [events, setEvents] = useState<WorkRequestEventView[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    let live = true;
    void workRequestHistoryAction(request.id).then((r) => {
      if (!live) return;
      if (r.success) setEvents(r.events);
      else setError(r.error.message);
    });
    return () => {
      live = false;
    };
  }, [request.id]);

  return (
    <Dialog open onOpenChange={(o) => (o ? null : onClose())}>
      <DialogContent
        className="max-h-[90dvh] overflow-y-auto sm:max-w-lg"
        onCloseAutoFocus={returnFocus(returnFocusTo)}
      >
        <DialogHeader>
          <DialogTitle>Work request history</DialogTitle>
          <DialogDescription>
            {request.employeeName} · {formatDate(request.workDate)} ·{" "}
            {WORK_CLASSIFICATION_LABEL[request.classification]}
          </DialogDescription>
        </DialogHeader>
        {error ? (
          <Alert variant="destructive">
            <CircleAlert aria-hidden />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        ) : events === null ? (
          <p role="status" className="flex items-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="size-4 animate-spin" aria-hidden /> Loading history…
          </p>
        ) : (
          <ol aria-label="Work request history" className="flex flex-col divide-y text-sm">
            {events.map((e) => (
              <li key={e.id} className="py-2">
                <p className="font-medium">
                  {EVENT_LABEL[e.action]} — {e.actorName ?? "System"}
                </p>
                <p className="text-xs text-muted-foreground">{formatDateTime(e.occurredAt)}</p>
                {e.reason ? <p className="mt-1 break-words">Reason: {e.reason}</p> : null}
              </li>
            ))}
          </ol>
        )}
      </DialogContent>
    </Dialog>
  );
}

function DecisionDialog({
  request: w,
  kind,
  onClose,
  returnFocusTo,
}: {
  request: WorkRequestView;
  kind: "approve" | "reject";
  onClose: () => void;
  returnFocusTo: HTMLElement | null;
}) {
  const reasonId = useId();
  const [reason, setReason] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function confirm() {
    setPending(true);
    setError(null);
    const r = await decideWorkRequestAction(
      w.id,
      kind === "approve" ? { decision: "approve" } : { decision: "reject", reason },
    );
    setPending(false);
    if (!r.success) {
      setError(r.error.message);
      return;
    }
    toast.success(kind === "approve" ? "Work request approved" : "Work request rejected");
    onClose();
  }

  return (
    <Dialog open onOpenChange={(o) => (o || pending ? null : onClose())}>
      <DialogContent className="sm:max-w-lg" onCloseAutoFocus={returnFocus(returnFocusTo)}>
        <DialogHeader>
          <DialogTitle>
            {kind === "approve" ? "Approve work request" : "Reject work request"}
          </DialogTitle>
          <DialogDescription>
            {w.employeeName} worked {hoursText(w.hours)} on {formatDate(w.workDate)} (
            {WORK_CLASSIFICATION_LABEL[w.classification]}) and asks for{" "}
            {WORK_COMPENSATION_LABEL[w.compensation].toLowerCase()}.
          </DialogDescription>
        </DialogHeader>
        <p className="rounded-md bg-muted/60 p-3 text-sm break-words">Reason: {w.reason}</p>
        {kind === "approve" ? (
          <p className="text-sm text-muted-foreground">
            {w.compensation === "cto"
              ? "Approving adds CTO to their balance (hours ÷ HR's hours per CTO day)."
              : "Approving sends it to HR/payroll, who decide the pay for this day type."}
          </p>
        ) : (
          <div className="grid gap-2">
            <Label htmlFor={reasonId}>Reason for rejecting</Label>
            <Textarea
              id={reasonId}
              rows={3}
              value={reason}
              disabled={pending}
              onChange={(e) => setReason(e.target.value)}
            />
          </div>
        )}
        {error ? (
          <Alert variant="destructive">
            <CircleAlert aria-hidden />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        ) : null}
        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={pending}>
            Cancel
          </Button>
          <Button onClick={confirm} disabled={pending}>
            {pending ? <Loader2 className="animate-spin" aria-hidden /> : null}
            {kind === "approve" ? "Approve" : "Reject"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
