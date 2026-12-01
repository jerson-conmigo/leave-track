"use client";

import { CircleAlert, Inbox, Loader2 } from "lucide-react";
import { useId, useState } from "react";
import { toast } from "sonner";
import { decideIdentityChangeAction } from "@/app/(app)/users/actions";
import { EmptyState } from "@/components/leave/empty-state";
import {
  describeIdentityChange,
  IDENTITY_STATUS_LABEL,
} from "@/components/profile/identity-changes";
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
import { formatDateTime } from "@/lib/format";
import type { IdentityChangeView } from "@/lib/identity-changes/types";

/**
 * TASK-045 (AC2) — HR's queue of name and email change requests: approve, or reject with a
 * reason. Your own request is shown but can't be decided by you (another HR Admin decides it).
 * Approved email changes stay listed until the person confirms them (or they expire).
 */
export function IdentityQueue({
  requests,
  sessionUserId,
}: {
  requests: IdentityChangeView[];
  sessionUserId: string;
}) {
  const [busy, setBusy] = useState<string | null>(null);
  const [rejecting, setRejecting] = useState<{
    r: IdentityChangeView;
    trigger: HTMLElement;
  } | null>(null);

  async function approve(r: IdentityChangeView) {
    setBusy(r.id);
    const res = await decideIdentityChangeAction(r.id, { decision: "approve" });
    setBusy(null);
    if (res.success) toast.success(`${r.employeeName}'s ${r.kind} change approved`);
    else toast.error(res.error.message);
  }

  return (
    <section aria-labelledby="identity-queue" className="mb-10 flex flex-col gap-3">
      <h2 id="identity-queue" className="text-lg font-semibold">
        Name and email change requests
      </h2>
      {requests.length === 0 ? (
        <EmptyState
          icon={Inbox}
          title="No requests waiting"
          description="When someone asks to change their name or sign-in email, it shows up here."
        />
      ) : (
        <ul aria-label="Name and email change requests" className="flex flex-col gap-3">
          {requests.map((r) => {
            const own = r.userId === sessionUserId;
            return (
              <li key={r.id} className="rounded-lg border bg-card p-4 text-sm shadow-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-medium">{r.employeeName}</p>
                  <Badge variant="secondary">
                    {r.status === "approved"
                      ? "Approved — waiting for them to confirm"
                      : IDENTITY_STATUS_LABEL[r.status]}
                  </Badge>
                </div>
                <p className="break-all">
                  {r.kind === "email"
                    ? `${r.currentEmail} → ${r.newEmail}`
                    : describeIdentityChange(r)}
                </p>
                {r.reason ? (
                  <p className="break-words text-muted-foreground">Reason: {r.reason}</p>
                ) : null}
                <p className="text-xs text-muted-foreground">Asked {formatDateTime(r.createdAt)}</p>
                {r.status === "pending" ? (
                  own ? (
                    <p className="mt-2 text-xs text-muted-foreground">
                      This is your own request — another HR Admin decides it.
                    </p>
                  ) : (
                    <div className="mt-2 flex flex-wrap gap-2">
                      <Button
                        size="sm"
                        className="min-h-11 md:min-h-8"
                        disabled={busy !== null}
                        aria-label={`Approve ${r.employeeName}'s ${r.kind} change`}
                        onClick={() => approve(r)}
                      >
                        {busy === r.id ? <Loader2 className="animate-spin" aria-hidden /> : null}
                        Approve
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className="min-h-11 md:min-h-8"
                        disabled={busy !== null}
                        aria-label={`Reject ${r.employeeName}'s ${r.kind} change`}
                        onClick={(e) => setRejecting({ r, trigger: e.currentTarget })}
                      >
                        Reject
                      </Button>
                    </div>
                  )
                ) : null}
              </li>
            );
          })}
        </ul>
      )}
      {rejecting ? (
        <RejectDialog
          request={rejecting.r}
          returnFocusTo={rejecting.trigger}
          onClose={() => setRejecting(null)}
        />
      ) : null}
    </section>
  );
}

function RejectDialog({
  request,
  returnFocusTo,
  onClose,
}: {
  request: IdentityChangeView;
  returnFocusTo: HTMLElement | null;
  onClose: () => void;
}) {
  const id = useId();
  const [reason, setReason] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function submit() {
    setPending(true);
    setError(null);
    const r = await decideIdentityChangeAction(request.id, { decision: "reject", reason });
    setPending(false);
    if (!r.success) {
      setError(r.error.message);
      return;
    }
    toast.success(`${request.employeeName}'s ${request.kind} change rejected`);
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
          <DialogTitle>Reject {request.employeeName}&apos;s request</DialogTitle>
          <DialogDescription>
            Nothing changes. {request.employeeName} is told, with your reason.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-2">
          <Label htmlFor={id}>Reason</Label>
          <Textarea
            id={id}
            value={reason}
            maxLength={500}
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
          <Button variant="destructive" onClick={submit} disabled={pending}>
            {pending ? <Loader2 className="animate-spin" aria-hidden /> : null}
            Reject
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
