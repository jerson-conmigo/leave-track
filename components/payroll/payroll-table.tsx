"use client";

import { Banknote, CircleAlert, Loader2 } from "lucide-react";
import { useId, useState } from "react";
import { toast } from "sonner";
import { processPayrollAction } from "@/app/(app)/work-requests/actions";
import { EmptyState } from "@/components/leave/empty-state";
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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { WORK_CLASSIFICATION_LABEL } from "@/lib/calendar/classify";
import { formatDate, formatDateTime, formatDayNumber } from "@/lib/format";
import type { PayrollRecordView } from "@/lib/work-requests/types";

/**
 * TASK-038 Phase B (HR Admin) — cash compensation records for payroll: the classification and
 * hours payroll needs, and "Mark payroll done" (once, with an optional payroll reference). The app
 * never calculates pay; payroll applies the treatment for each day type.
 */
export function PayrollTable({
  records,
  sessionUserId,
}: {
  records: PayrollRecordView[];
  sessionUserId: string;
}) {
  const [processing, setProcessing] = useState<PayrollRecordView | null>(null);
  const [trigger, setTrigger] = useState<HTMLElement | null>(null);

  if (records.length === 0) {
    return (
      <EmptyState
        icon={Banknote}
        title="No cash compensation records"
        description="Approved cash compensation requests appear here for payroll."
      />
    );
  }

  return (
    <>
      <ul aria-label="Payroll records" className="flex flex-col gap-3">
        {records.map((r) => (
          <li
            key={r.id}
            className="flex flex-col gap-2 rounded-lg border bg-card p-4 shadow-xs md:flex-row md:items-start md:justify-between"
          >
            <div className="min-w-0">
              <p className="font-medium">{r.employeeName}</p>
              <p className="text-sm">
                {formatDate(r.workDate)} · {formatDayNumber(r.hours)}{" "}
                {r.hours === 1 ? "hour" : "hours"} · {WORK_CLASSIFICATION_LABEL[r.classification]}
              </p>
              <p className="text-xs text-muted-foreground">
                {r.status === "processed"
                  ? `Done in payroll — recorded by ${r.processedByName ?? "Unknown"} on ${formatDateTime(r.processedAt!)}${r.payrollReference ? ` · ${r.payrollReference}` : ""}`
                  : "Approved — not yet done in payroll"}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant={r.status === "processed" ? "secondary" : "outline"}>
                {r.status === "processed" ? "Done in payroll" : "Approved"}
              </Badge>
              {r.status === "approved" && r.userId !== sessionUserId ? (
                <Button
                  size="sm"
                  className="min-h-11 md:min-h-8"
                  aria-label={`Mark payroll done: ${r.employeeName}, ${formatDate(r.workDate)}`}
                  onClick={(e) => {
                    setTrigger(e.currentTarget);
                    setProcessing(r);
                  }}
                >
                  Mark payroll done
                </Button>
              ) : null}
            </div>
          </li>
        ))}
      </ul>
      {processing ? (
        <ProcessDialog
          record={processing}
          onClose={() => setProcessing(null)}
          returnFocusTo={trigger}
        />
      ) : null}
    </>
  );
}

function ProcessDialog({
  record,
  onClose,
  returnFocusTo,
}: {
  record: PayrollRecordView;
  onClose: () => void;
  returnFocusTo: HTMLElement | null;
}) {
  const refId = useId();
  const [reference, setReference] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function confirm() {
    setPending(true);
    setError(null);
    const r = await processPayrollAction(record.id, { payrollReference: reference });
    setPending(false);
    if (!r.success) {
      setError(r.error.message);
      return;
    }
    toast.success("Marked as done in payroll");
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
          <DialogTitle>Mark payroll done</DialogTitle>
          <DialogDescription>
            {record.employeeName} · {formatDate(record.workDate)} ·{" "}
            {WORK_CLASSIFICATION_LABEL[record.classification]}. Records that payroll has paid or
            otherwise handled this compensation; LeaveTrack itself pays nothing.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-2">
          <Label htmlFor={refId}>Payroll reference (optional)</Label>
          <Input
            id={refId}
            value={reference}
            disabled={pending}
            onChange={(e) => setReference(e.target.value)}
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
            Mark payroll done
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
