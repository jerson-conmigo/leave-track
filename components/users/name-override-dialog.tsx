"use client";

import { CircleAlert, Loader2 } from "lucide-react";
import { useId, useState } from "react";
import { toast } from "sonner";
import { overrideNameAction } from "@/app/(app)/users/actions";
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
import type { UserAdminView } from "@/lib/users/types";

/** TASK-045 (AC4) — HR changes someone else's name directly; a reason is required. */
export function NameOverrideDialog({
  user,
  onClose,
  returnFocusTo,
}: {
  user: UserAdminView;
  onClose: () => void;
  returnFocusTo: HTMLElement | null;
}) {
  const ids = { first: useId(), last: useId(), reason: useId() };
  const [firstName, setFirstName] = useState(user.firstName ?? user.name);
  const [lastName, setLastName] = useState(user.lastName ?? "");
  const [reason, setReason] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function submit() {
    setPending(true);
    setError(null);
    const r = await overrideNameAction(user.id, { firstName, lastName, reason });
    setPending(false);
    if (!r.success) {
      setError(r.error.message);
      return;
    }
    toast.success("Name changed");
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
          <DialogTitle>Change {user.name}&apos;s name</DialogTitle>
          <DialogDescription>
            This changes it now, without a request. Give a reason: it&apos;s recorded, and{" "}
            {user.name} is told.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="grid gap-2">
              <Label htmlFor={ids.first}>First name</Label>
              <Input
                id={ids.first}
                value={firstName}
                autoComplete="off"
                disabled={pending}
                onChange={(e) => setFirstName(e.target.value)}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor={ids.last}>Last name</Label>
              <Input
                id={ids.last}
                value={lastName}
                autoComplete="off"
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
              maxLength={500}
              disabled={pending}
              onChange={(e) => setReason(e.target.value)}
            />
          </div>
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
          <Button onClick={submit} disabled={pending}>
            {pending ? <Loader2 className="animate-spin" aria-hidden /> : null}
            Change name
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
