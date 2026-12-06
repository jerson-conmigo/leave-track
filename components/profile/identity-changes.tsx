"use client";

import { CircleAlert, Loader2, MailCheck } from "lucide-react";
import { useId, useState } from "react";
import { toast } from "sonner";
import {
  cancelIdentityChangeAction,
  requestIdentityChangeAction,
  sendEmailConfirmationAction,
} from "@/app/(app)/profile/actions";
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
import { Textarea } from "@/components/ui/textarea";
import { formatDateTime } from "@/lib/format";
import type { IdentityChangeStatus, IdentityChangeView } from "@/lib/identity-changes/types";

export const IDENTITY_STATUS_LABEL: Record<IdentityChangeStatus, string> = {
  pending: "Waiting for HR",
  approved: "Approved — confirm your new address",
  rejected: "Rejected",
  cancelled: "Cancelled",
  confirmed: "Done",
  applied: "Done",
  expired: "Expired",
};

export function describeIdentityChange(r: IdentityChangeView): string {
  return r.kind === "email"
    ? `Email → ${r.newEmail}`
    : `Name → ${`${r.newFirstName ?? ""} ${r.newLastName ?? ""}`.trim()}`;
}

type Open = "name" | "email" | null;

/**
 * TASK-045 — on Profile: ask to change your name (with a reason) or your sign-in email; see your
 * requests; cancel an open one; once HR approved an email change, send the confirmation link.
 */
export function IdentityChanges({
  requests,
  firstName,
  lastName,
  realSignIn,
}: {
  requests: IdentityChangeView[];
  firstName: string;
  lastName: string;
  /** Email changes need a real sign-in provider (hidden in demo sign-in). */
  realSignIn: boolean;
}) {
  const [open, setOpen] = useState<Open>(null);
  const [trigger, setTrigger] = useState<HTMLElement | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const openName = requests.some(
    (r) => r.kind === "name" && (r.status === "pending" || r.status === "approved"),
  );
  const openEmail = requests.some(
    (r) => r.kind === "email" && (r.status === "pending" || r.status === "approved"),
  );

  async function act(
    id: string,
    fn: () => Promise<{ success: boolean; error?: { message: string } }>,
    done: string,
  ) {
    setBusy(id);
    const r = await fn();
    setBusy(null);
    if (r.success) toast.success(done);
    else toast.error(r.error?.message ?? "Something went wrong. Please try again.");
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap gap-2">
        <Button
          variant="outline"
          className="min-h-11 md:min-h-9"
          disabled={openName}
          onClick={(e) => {
            setTrigger(e.currentTarget);
            setOpen("name");
          }}
        >
          Request a name change
        </Button>
        {realSignIn ? (
          <Button
            variant="outline"
            className="min-h-11 md:min-h-9"
            disabled={openEmail}
            onClick={(e) => {
              setTrigger(e.currentTarget);
              setOpen("email");
            }}
          >
            Request an email change
          </Button>
        ) : null}
      </div>
      {!realSignIn ? (
        <p className="text-sm text-muted-foreground">
          Email changes aren&apos;t available with demo sign-in.
        </p>
      ) : null}

      {requests.length > 0 ? (
        <ul aria-label="Your change requests" className="flex flex-col gap-2">
          {requests.slice(0, 5).map((r) => (
            <li key={r.id} className="rounded-lg border p-3 text-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-medium break-all">{describeIdentityChange(r)}</p>
                <Badge variant={r.status === "rejected" ? "outline" : "secondary"}>
                  {IDENTITY_STATUS_LABEL[r.status]}
                </Badge>
              </div>
              <p className="text-xs text-muted-foreground">
                Asked {formatDateTime(r.createdAt)}
                {r.decidedByName ? ` · Decided by ${r.decidedByName}` : ""}
              </p>
              {r.decisionReason ? (
                <p className="mt-1 break-words">Reason: {r.decisionReason}</p>
              ) : null}
              {r.status === "approved" && r.kind === "email" ? (
                <p className="mt-2 text-muted-foreground">
                  Send the confirmation link, then open it from your new inbox within 7 days of
                  approval. Your sign-in email changes once it&apos;s confirmed, and your current
                  address is told.
                </p>
              ) : null}
              {r.status === "pending" || r.status === "approved" ? (
                <div className="mt-2 flex flex-wrap gap-2">
                  {r.status === "approved" && r.kind === "email" ? (
                    <Button
                      size="sm"
                      className="min-h-11 md:min-h-8"
                      disabled={busy !== null}
                      onClick={() =>
                        act(r.id, () => sendEmailConfirmationAction(r.id), "Confirmation link sent")
                      }
                    >
                      {busy === r.id ? (
                        <Loader2 className="animate-spin" aria-hidden />
                      ) : (
                        <MailCheck aria-hidden />
                      )}
                      Send confirmation link
                    </Button>
                  ) : null}
                  <Button
                    size="sm"
                    variant="outline"
                    className="min-h-11 md:min-h-8"
                    disabled={busy !== null}
                    aria-label={`Cancel the request: ${describeIdentityChange(r)}`}
                    onClick={() =>
                      act(r.id, () => cancelIdentityChangeAction(r.id), "Request cancelled")
                    }
                  >
                    Cancel request
                  </Button>
                </div>
              ) : null}
            </li>
          ))}
        </ul>
      ) : null}

      {open ? (
        <RequestDialog
          kind={open}
          firstName={firstName}
          lastName={lastName}
          onClose={() => setOpen(null)}
          returnFocusTo={trigger}
        />
      ) : null}
    </div>
  );
}

function RequestDialog({
  kind,
  firstName: currentFirst,
  lastName: currentLast,
  onClose,
  returnFocusTo,
}: {
  kind: "name" | "email";
  firstName: string;
  lastName: string;
  onClose: () => void;
  returnFocusTo: HTMLElement | null;
}) {
  const ids = { first: useId(), last: useId(), reason: useId(), email: useId() };
  const [firstName, setFirstName] = useState(currentFirst);
  const [lastName, setLastName] = useState(currentLast);
  const [reason, setReason] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function submit() {
    setPending(true);
    setError(null);
    const r = await requestIdentityChangeAction(
      kind === "name" ? { kind, firstName, lastName, reason } : { kind, newEmail },
    );
    setPending(false);
    if (!r.success) {
      setError(r.error.message);
      return;
    }
    toast.success("Request sent to HR");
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
          <DialogTitle>
            {kind === "name" ? "Request a name change" : "Request an email change"}
          </DialogTitle>
          <DialogDescription>
            {kind === "name"
              ? "Your name is part of your identity at work, so HR approves the change. Tell them why."
              : "HR approves the change first. Then you confirm it from your new inbox, and you sign in with the new address."}
          </DialogDescription>
        </DialogHeader>
        {kind === "name" ? (
          <div className="grid gap-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="grid gap-2">
                <Label htmlFor={ids.first}>First name</Label>
                <Input
                  id={ids.first}
                  value={firstName}
                  autoComplete="given-name"
                  disabled={pending}
                  onChange={(e) => setFirstName(e.target.value)}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor={ids.last}>Last name</Label>
                <Input
                  id={ids.last}
                  value={lastName}
                  autoComplete="family-name"
                  disabled={pending}
                  onChange={(e) => setLastName(e.target.value)}
                />
              </div>
            </div>
            <div className="grid gap-2">
              <Label htmlFor={ids.reason}>Reason</Label>
              <Textarea
                id={ids.reason}
                value={reason}
                disabled={pending}
                maxLength={500}
                onChange={(e) => setReason(e.target.value)}
              />
            </div>
          </div>
        ) : (
          <div className="grid gap-2">
            <Label htmlFor={ids.email}>New work email</Label>
            <Input
              id={ids.email}
              type="email"
              autoComplete="email"
              value={newEmail}
              disabled={pending}
              onChange={(e) => setNewEmail(e.target.value)}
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
          <Button onClick={submit} disabled={pending}>
            {pending ? <Loader2 className="animate-spin" aria-hidden /> : null}
            Send to HR
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
