"use client";

import { CalendarX2, CircleAlert, Loader2 } from "lucide-react";
import { useId, useState } from "react";
import { toast } from "sonner";
import { recordConflictExceptionAction } from "@/app/(app)/work-requests/actions";
import { EmptyState } from "@/components/leave/empty-state";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { formatDate, formatDateRange } from "@/lib/format";
import type { ConflictDisposition, OpenConflict } from "@/lib/work-requests/types";

const DISPOSITION_TEXT: Record<ConflictDisposition, { label: string; hint: string }> = {
  keep_both: {
    label: "Keep both",
    hint: "The leave and the work request may both stand for this date.",
  },
  follow_up: {
    label: "Follow up outside LeaveTrack",
    hint: "HR resolves it separately. Nothing in LeaveTrack changes.",
  },
};

type Target = { kind: "existing"; conflict: OpenConflict } | { kind: "new" };

/**
 * TASK-060 (HR Admin, PRD R-12) — leave ↔ work-request conflicts: the review queue of EXISTING
 * conflicts (record keep_both or follow_up) and "Record an exception" for a NEW one (keep_both —
 * the employee then submits). Every record needs a reason, is kept forever and notifies the
 * employee and their manager. No leave or work request is ever changed or cancelled here.
 */
export function ConflictSection({
  conflicts,
  employees,
}: {
  conflicts: OpenConflict[];
  /** Everyone but the HR Admin viewing (no exception on your own date). */
  employees: { id: string; name: string }[];
}) {
  const [target, setTarget] = useState<Target | null>(null);
  const [trigger, setTrigger] = useState<HTMLElement | null>(null);

  return (
    <section aria-labelledby="leave-conflicts" className="mt-10 flex flex-col gap-3">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 id="leave-conflicts" className="text-lg font-semibold">
            Leave and work-request conflicts
          </h2>
          <p className="text-sm text-muted-foreground">
            A day can&apos;t be both charged as leave and claimed as holiday / rest day work.
            Weekends and holidays inside a leave aren&apos;t charged, so they aren&apos;t conflicts.
          </p>
        </div>
        <Button
          variant="outline"
          className="min-h-11 md:min-h-9"
          onClick={(e) => {
            setTrigger(e.currentTarget);
            setTarget({ kind: "new" });
          }}
        >
          Record an exception
        </Button>
      </div>

      {conflicts.length === 0 ? (
        <EmptyState
          icon={CalendarX2}
          title="No conflicts to review"
          description="Existing conflicts between leave and holiday / rest day work appear here until HR records how each is handled."
        />
      ) : (
        <ul aria-label="Conflicts to review" className="flex flex-col gap-3">
          {conflicts.map((c) => (
            <li
              key={`${c.workRequestId}:${c.leaveRequestId}`}
              className="flex flex-col gap-2 rounded-lg border bg-card p-4 shadow-xs md:flex-row md:items-start md:justify-between"
            >
              <div className="min-w-0">
                <p className="font-medium">
                  {c.employeeName} · {formatDate(c.workDate)}
                </p>
                <p className="text-sm">
                  {c.leaveStatus === "approved" ? "Approved" : "Pending"} {c.leaveType} leave (
                  {formatDateRange(c.leaveStartDate, c.leaveEndDate)}) and a{" "}
                  {c.workStatus === "approved" ? "approved" : "pending"} holiday / rest day work
                  request for the same day.
                </p>
              </div>
              <Button
                size="sm"
                className="min-h-11 md:min-h-8"
                aria-label={`Record disposition: ${c.employeeName}, ${formatDate(c.workDate)}`}
                onClick={(e) => {
                  setTrigger(e.currentTarget);
                  setTarget({ kind: "existing", conflict: c });
                }}
              >
                Record disposition
              </Button>
            </li>
          ))}
        </ul>
      )}

      {target ? (
        <ConflictDialog
          target={target}
          employees={employees}
          onClose={() => setTarget(null)}
          returnFocusTo={trigger}
        />
      ) : null}
    </section>
  );
}

function ConflictDialog({
  target,
  employees,
  onClose,
  returnFocusTo,
}: {
  target: Target;
  employees: { id: string; name: string }[];
  onClose: () => void;
  returnFocusTo: HTMLElement | null;
}) {
  const ids = { employee: useId(), date: useId(), reason: useId(), disposition: useId() };
  const existing = target.kind === "existing" ? target.conflict : null;
  const [userId, setUserId] = useState(existing?.userId ?? "");
  const [workDate, setWorkDate] = useState(existing?.workDate ?? "");
  const [disposition, setDisposition] = useState<ConflictDisposition>("keep_both");
  const [reason, setReason] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function confirm() {
    setPending(true);
    setError(null);
    const r = await recordConflictExceptionAction({
      userId,
      workDate,
      disposition: existing ? disposition : "keep_both",
      reason,
      leaveRequestId: existing?.leaveRequestId ?? null,
      workRequestId: existing?.workRequestId ?? null,
    });
    setPending(false);
    if (!r.success) {
      setError(r.error.message);
      return;
    }
    toast.success(existing ? "Disposition recorded" : "Exception recorded");
    onClose();
  }

  return (
    <Dialog open onOpenChange={(o) => (o || pending ? null : onClose())}>
      <DialogContent
        className="sm:max-w-lg"
        onCloseAutoFocus={(event) => {
          event.preventDefault();
          (returnFocusTo?.isConnected ? returnFocusTo : document.getElementById("main"))?.focus();
        }}
      >
        <DialogHeader>
          <DialogTitle>{existing ? "Record disposition" : "Record an exception"}</DialogTitle>
          <DialogDescription>
            {existing
              ? `${existing.employeeName} · ${formatDate(existing.workDate)}: ${existing.leaveType} leave and holiday / rest day work on the same day. Neither request is changed.`
              : "Let an employee's leave and holiday / rest day work both stand on one date (for example, they were called in). They can then submit the work request. Neither request is changed."}{" "}
            The employee and their manager are notified.
          </DialogDescription>
        </DialogHeader>

        {existing ? (
          <fieldset className="grid gap-2" aria-describedby={ids.disposition}>
            <legend className="mb-1 text-sm font-medium">How it&apos;s handled</legend>
            {(Object.keys(DISPOSITION_TEXT) as ConflictDisposition[]).map((d) => (
              <label
                key={d}
                className="flex min-h-11 cursor-pointer items-start gap-3 rounded-md border p-3 has-[:checked]:border-primary has-[:focus-visible]:ring-[3px] has-[:focus-visible]:ring-ring/50"
              >
                <input
                  type="radio"
                  name="disposition"
                  value={d}
                  checked={disposition === d}
                  disabled={pending}
                  onChange={() => setDisposition(d)}
                  className="peer sr-only"
                />
                <span
                  aria-hidden
                  className="mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full border border-input peer-checked:border-primary"
                >
                  <span
                    className={`size-2 rounded-full ${disposition === d ? "bg-primary" : "bg-transparent"}`}
                  />
                </span>
                <span>
                  <span className="block text-sm font-medium">{DISPOSITION_TEXT[d].label}</span>
                  <span className="block text-xs text-muted-foreground">
                    {DISPOSITION_TEXT[d].hint}
                  </span>
                </span>
              </label>
            ))}
            <p id={ids.disposition} className="text-xs text-muted-foreground">
              Choose one.
            </p>
          </fieldset>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="grid gap-2">
              <Label htmlFor={ids.employee}>Employee</Label>
              <select
                id={ids.employee}
                value={userId}
                disabled={pending}
                onChange={(e) => setUserId(e.target.value)}
                className="h-11 w-full rounded-md border border-input bg-transparent px-3 text-base shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 md:h-9 md:text-sm"
              >
                <option value="">Choose…</option>
                {employees.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid gap-2">
              <Label htmlFor={ids.date}>Date</Label>
              <Input
                id={ids.date}
                type="date"
                value={workDate}
                disabled={pending}
                onChange={(e) => setWorkDate(e.target.value)}
              />
            </div>
          </div>
        )}

        <div className="grid gap-2">
          <Label htmlFor={ids.reason}>Reason</Label>
          <Textarea
            id={ids.reason}
            rows={3}
            value={reason}
            disabled={pending}
            onChange={(e) => setReason(e.target.value)}
          />
        </div>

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
            {existing ? "Record disposition" : "Record exception"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
