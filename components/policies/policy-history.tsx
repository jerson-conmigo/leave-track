"use client";

import { CircleAlert, Loader2 } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { policyHistoryAction, withdrawPolicyAction } from "@/app/(app)/policies/actions";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { PolicyVersionView, PolicyView } from "@/lib/data/types";
import { formatDateTime, formatDays, formatMonth } from "@/lib/format";
import { POLICY_BASELINE_FROM } from "@/lib/policies/baseline";

/**
 * TASK-039 (AC3) — a (user, type)'s policy history: every version with who set it and when,
 * newest month first. A version whose month has not been accrued (`effectiveFrom >=
 * firstOpenMonth`) can be withdrawn; it stays listed, marked withdrawn.
 */
export function PolicyHistory({
  row,
  open,
  onOpenChange,
  firstOpenMonth,
  canWithdraw,
  returnFocusTo,
}: {
  row: PolicyView;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  firstOpenMonth: string;
  canWithdraw: boolean;
  returnFocusTo?: HTMLElement | null;
}) {
  const [versions, setVersions] = useState<PolicyVersionView[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  const [reload, setReload] = useState(0);

  // Fetch on open and after a withdrawal; state is set only in the promise callback.
  useEffect(() => {
    if (!open) return;
    let live = true;
    void policyHistoryAction(row.userId, row.leaveTypeId).then((result) => {
      if (!live) return;
      if (result.success) setVersions(result.versions);
      else setError(result.error.message);
    });
    return () => {
      live = false;
    };
  }, [open, row.userId, row.leaveTypeId, reload]);

  async function withdraw(v: PolicyVersionView) {
    setBusy(v.id);
    const result = await withdrawPolicyAction(v.id);
    setBusy(null);
    if (!result.success) {
      setError(result.error.message);
      return;
    }
    toast.success("Scheduled rate withdrawn");
    setReload((n) => n + 1);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="max-h-[90dvh] overflow-y-auto sm:max-w-lg"
        onCloseAutoFocus={(event) => {
          event.preventDefault();
          const target = returnFocusTo?.isConnected
            ? returnFocusTo
            : document.getElementById("main");
          target?.focus();
        }}
      >
        <DialogHeader>
          <DialogTitle>Policy history</DialogTitle>
          <DialogDescription>
            {row.userName} · {row.leaveType}. Each rate applies from its month until the next one.
          </DialogDescription>
        </DialogHeader>

        {error ? (
          <Alert variant="destructive">
            <CircleAlert aria-hidden />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        ) : null}

        {versions === null && !error ? (
          <p role="status" className="flex items-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="size-4 animate-spin" aria-hidden /> Loading history…
          </p>
        ) : null}

        {versions ? (
          <ul aria-label="Policy versions" className="flex flex-col divide-y text-sm">
            {versions.map((v) => {
              const withdrawable =
                canWithdraw && v.withdrawnAt === null && v.effectiveFrom >= firstOpenMonth;
              return (
                <li key={v.id} className="flex flex-wrap items-start justify-between gap-2 py-3">
                  <div className="min-w-0">
                    <p className="font-medium">
                      {formatDays(v.accrualPerMonth)} a month from{" "}
                      {v.effectiveFrom === POLICY_BASELINE_FROM
                        ? "the start"
                        : formatMonth(v.effectiveFrom)}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {v.createdByName
                        ? `Set by ${v.createdByName} on ${formatDateTime(v.createdAt)}`
                        : "Original rate"}
                      {v.withdrawnAt
                        ? ` · withdrawn by ${v.withdrawnByName ?? "Unknown"} on ${formatDateTime(v.withdrawnAt)}`
                        : ""}
                    </p>
                  </div>
                  {v.withdrawnAt ? (
                    <Badge variant="secondary">Withdrawn</Badge>
                  ) : withdrawable ? (
                    <Button
                      variant="outline"
                      size="sm"
                      className="min-h-11 md:min-h-8"
                      disabled={busy !== null}
                      aria-label={`Withdraw the ${formatDays(v.accrualPerMonth)} rate from ${formatMonth(v.effectiveFrom)}`}
                      onClick={() => withdraw(v)}
                    >
                      {busy === v.id ? <Loader2 className="animate-spin" aria-hidden /> : null}
                      Withdraw
                    </Button>
                  ) : null}
                </li>
              );
            })}
          </ul>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
