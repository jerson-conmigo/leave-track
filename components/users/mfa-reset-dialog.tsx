"use client";

import { CircleAlert, Loader2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { resetAuthenticatorAction } from "@/app/(app)/users/actions";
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
import type { UserAdminView } from "@/lib/users/types";

/** TASK-064 — HR removes someone's authenticator apps after they lost every one. */
export function MfaResetDialog({
  user,
  onClose,
  returnFocusTo,
}: {
  user: UserAdminView;
  onClose: () => void;
  returnFocusTo: HTMLElement | null;
}) {
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function submit() {
    setPending(true);
    setError(null);
    const r = await resetAuthenticatorAction(user.id);
    setPending(false);
    if (!r.success) {
      setError(r.error.message);
      return;
    }
    toast.success(`Two-step verification reset for ${user.name}`);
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
          <DialogTitle>Reset two-step verification for {user.name}?</DialogTitle>
          <DialogDescription>
            This removes every authenticator app they have and signs them out everywhere.{" "}
            {user.name} is told, and it is recorded with your name. Only do this once you are sure
            it is them asking.
          </DialogDescription>
        </DialogHeader>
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
            Reset two-step verification
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
