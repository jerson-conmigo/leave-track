"use client";

import { CircleAlert, Loader2, TriangleAlert } from "lucide-react";
import { useId, useState } from "react";
import { LeaveTypeBadge } from "@/components/leave/leave-type-badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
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
import type { ActionResult, Decision, TeamRequestView } from "@/lib/data/types";
import { addDays } from "@/lib/data/decimal";
import { formatDateRange, formatDays } from "@/lib/format";
import { RejectReasonSchema } from "@/lib/validation/leave-request";

export type { Decision } from "@/lib/data/types";

type DecisionDialogProps = {
  request: TeamRequestView | null;
  decision: Decision;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Rejection always passes a validated reason (US-03 AC2). */
  onConfirm: (reason?: string) => Promise<ActionResult>;
  /**
   * Where focus goes when the dialog closes. Needed because this dialog is opened
   * from outside (no Radix DialogTrigger), so Radix's default would drop focus to
   * <body> (WCAG 2.4.3). Falls back to <main> if the element left the DOM (e.g. the
   * row turned into an "Approved" badge).
   */
  returnFocusTo?: HTMLElement | null;
};

export function DecisionDialog({
  request,
  decision,
  open,
  onOpenChange,
  onConfirm,
  returnFocusTo,
}: DecisionDialogProps) {
  const [reason, setReason] = useState("");
  const [fieldError, setFieldError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const reasonId = useId();
  const isReject = decision === "reject";

  function handleOpenChange(next: boolean) {
    if (pending) return;
    if (!next) {
      setReason("");
      setFieldError(null);
      setSubmitError(null);
    }
    onOpenChange(next);
  }

  async function confirm() {
    let validReason: string | undefined;
    if (isReject) {
      const parsed = RejectReasonSchema.safeParse(reason);
      if (!parsed.success) {
        setFieldError(parsed.error.issues[0]?.message ?? "Enter a reason.");
        return;
      }
      validReason = parsed.data;
    }
    setPending(true);
    setSubmitError(null);
    const result = await onConfirm(validReason);
    setPending(false);
    if (!result.success) {
      setSubmitError(result.error.message);
      return;
    }
    handleOpenChange(false);
  }

  if (!request) return null;

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent
        className="sm:max-w-md"
        onCloseAutoFocus={(event) => {
          event.preventDefault();
          const target = returnFocusTo?.isConnected
            ? returnFocusTo
            : document.getElementById("main");
          target?.focus();
        }}
      >
        <DialogHeader>
          <DialogTitle>{isReject ? "Reject leave request?" : "Approve leave request?"}</DialogTitle>
          <DialogDescription>
            {isReject
              ? `${request.employee.name} will be notified. Their balance won't change.`
              : request.balanceAvailable !== null
                ? `${request.employee.name}'s balance will be reduced by ${formatDays(addDays(request.days, -request.unpaidDays))}.`
                : `${request.employee.name}'s balance won't change.`}
          </DialogDescription>
        </DialogHeader>

        <div className="rounded-md bg-muted/60 p-3 text-sm">
          <div className="flex flex-wrap items-center gap-2">
            <LeaveTypeBadge type={request.leaveType} />
            <span className="font-medium">
              {formatDateRange(request.startDate, request.endDate)}
            </span>
            <span className="text-muted-foreground">· {formatDays(request.days)}</span>
          </div>
          <p className="mt-2 break-words text-muted-foreground">&ldquo;{request.reason}&rdquo;</p>
        </div>

        {!isReject && request.unpaidDays > 0 ? (
          <Alert
            role="status"
            className="border-status-pending-foreground/30 bg-status-pending text-status-pending-foreground"
          >
            <TriangleAlert aria-hidden />
            <AlertTitle>Part of this request is unpaid</AlertTitle>
            <AlertDescription className="text-status-pending-foreground">
              {request.employee.name} asked for more {request.leaveType} than they have, so{" "}
              {formatDays(request.unpaidDays)} of the {formatDays(request.days)} are recorded as
              unpaid leave.
            </AlertDescription>
          </Alert>
        ) : null}

        {isReject ? (
          <div className="grid gap-2">
            <Label htmlFor={reasonId}>Reason for rejecting</Label>
            <Textarea
              id={reasonId}
              rows={3}
              value={reason}
              disabled={pending}
              aria-invalid={fieldError ? true : undefined}
              aria-describedby={fieldError ? `${reasonId}-error` : undefined}
              onChange={(e) => {
                setReason(e.target.value);
                if (fieldError) setFieldError(null);
              }}
              placeholder="e.g. Overlaps the release freeze — could you pick another week?"
            />
            {fieldError ? (
              <p id={`${reasonId}-error`} className="text-sm text-destructive">
                {fieldError}
              </p>
            ) : null}
          </div>
        ) : null}

        {submitError ? (
          <Alert variant="destructive">
            <CircleAlert aria-hidden />
            <AlertDescription>{submitError}</AlertDescription>
          </Alert>
        ) : null}

        <DialogFooter>
          <Button variant="outline" onClick={() => handleOpenChange(false)} disabled={pending}>
            Cancel
          </Button>
          <Button
            variant={isReject ? "destructive" : "default"}
            onClick={confirm}
            disabled={pending}
          >
            {pending ? <Loader2 className="animate-spin" aria-hidden /> : null}
            {isReject ? "Reject request" : "Approve request"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
