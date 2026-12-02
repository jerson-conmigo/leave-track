"use client";

import { CircleAlert, Loader2, ShieldCheck, Smartphone } from "lucide-react";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import {
  confirmAuthenticatorAction,
  removeAuthenticatorAction,
  startAuthenticatorAction,
  turnOffTwoStepAction,
} from "@/app/(app)/profile/actions";
import { CodeInput } from "@/components/auth/code-input";
import { TotpSetup } from "@/components/auth/totp-setup";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button, buttonVariants } from "@/components/ui/button";
import { formatDateTime } from "@/lib/format";
import type { TotpFactor } from "@/lib/mfa/types";
import { cn } from "@/lib/utils";

/** Wraps at 200% text on a 320px screen instead of widening the page; ≥ 44px on touch. */
const WRAP = "h-auto min-h-11 max-w-full whitespace-normal md:min-h-9";

/**
 * TASK-046 / TASK-063 — your authenticator apps. HR Admins always use one (they can't remove their
 * last — the server refuses too). Employees and Managers can turn it on or off themselves, but
 * can only SET UP a new one while HR has allowed it (`canAdd`); turning it off is always possible.
 */
export function MfaSettings({
  factors,
  hrAdmin,
  canAdd,
}: {
  factors: TotpFactor[];
  hrAdmin: boolean;
  /** HR Admin, or HR's "Allow two-step verification" switch is on. */
  canAdd: boolean;
}) {
  // A new key after each successful add, so the set-up can run again for a second device.
  const [round, setRound] = useState(0);
  const lastRequired = hrAdmin && factors.length <= 1;

  return (
    <div className="flex flex-col gap-5">
      <p className="flex items-center gap-2 text-sm">
        <ShieldCheck
          className={cn(
            "size-4",
            factors.length ? "text-status-approved-foreground" : "text-muted-foreground",
          )}
          aria-hidden
        />
        {factors.length
          ? "On — you enter a code from your authenticator app each time you sign in."
          : canAdd
            ? "Off — you sign in with your password or an emailed code only."
            : "Off — HR hasn't turned on two-step verification."}
      </p>

      {factors.length > 0 && !canAdd ? (
        <p className="text-sm text-muted-foreground">
          HR isn&apos;t allowing new set-ups right now. Yours stays on until you turn it off.
        </p>
      ) : null}

      {factors.length ? (
        <ul aria-label="Your authenticator apps" className="flex flex-col gap-2">
          {factors.map((f, i) => (
            <li
              key={f.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-lg border p-3 text-sm"
            >
              <span className="flex items-center gap-2">
                <Smartphone className="size-4 text-muted-foreground" aria-hidden />
                <span>
                  Authenticator app {i + 1}
                  <span className="block text-xs text-muted-foreground">
                    Added {formatDateTime(f.createdAt)}
                  </span>
                </span>
              </span>
              {lastRequired ? (
                <span className="text-xs text-muted-foreground">Required for HR Admins</span>
              ) : (
                <RemoveButton factorId={f.id} label={`Authenticator app ${i + 1}`} />
              )}
            </li>
          ))}
        </ul>
      ) : null}

      {factors.length > 0 && !hrAdmin ? <TurnOffButton /> : null}

      {canAdd ? (
        <TotpSetup
          key={round}
          start={startAuthenticatorAction}
          confirm={async (prev, fd) => {
            const r = await confirmAuthenticatorAction(prev, fd);
            if (r.done) {
              toast.success("Authenticator app added");
              setRound((n) => n + 1);
            }
            return r;
          }}
          startLabel={factors.length ? "Add another authenticator app" : "Set up authenticator app"}
          submitLabel="Verify and turn on"
        />
      ) : null}
    </div>
  );
}

function RemoveButton({ factorId, label }: { factorId: string; label: string }) {
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();
  const remove = () =>
    startTransition(async () => {
      const r = await removeAuthenticatorAction(factorId);
      if (r.success) {
        toast.success("Authenticator app removed");
        setOpen(false);
      } else {
        toast.error(r.error.message);
      }
    });

  return (
    <AlertDialog open={open} onOpenChange={(next) => !pending && setOpen(next)}>
      <AlertDialogTrigger asChild>
        <Button variant="outline" size="sm" className={WRAP} aria-label={`Remove ${label}`}>
          Remove
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Remove this authenticator app?</AlertDialogTitle>
          <AlertDialogDescription>
            Its codes will stop working for LeaveTrack. If it&apos;s your only one, two-step
            verification turns off.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel
            className={cn(buttonVariants({ variant: "outline" }), WRAP)}
            disabled={pending}
          >
            Keep it
          </AlertDialogCancel>
          <AlertDialogAction
            className={cn(buttonVariants({ variant: "destructive" }), WRAP)}
            disabled={pending}
            onClick={(e) => {
              e.preventDefault();
              remove();
            }}
          >
            Remove
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

/**
 * TASK-063 — turn two-step verification off: removes every authenticator app, after a code from
 * one of them (the server needs it to remove them in the right order, and it stops a signed-in but
 * unattended screen from switching protection off).
 */
function TurnOffButton() {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const code = String(new FormData(e.currentTarget).get("code") ?? "");
    setError(null);
    startTransition(async () => {
      const r = await turnOffTwoStepAction(code);
      if (r.success) {
        toast.success("Two-step verification is off");
        setOpen(false);
      } else {
        setError(r.error.message);
      }
    });
  };

  return (
    <AlertDialog
      open={open}
      onOpenChange={(next) => {
        if (pending) return;
        setOpen(next);
        if (!next) setError(null);
      }}
    >
      <AlertDialogTrigger asChild>
        <Button variant="outline" className={cn(WRAP, "self-start")}>
          Turn off two-step verification
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <form onSubmit={submit} className="flex flex-col gap-4">
          <AlertDialogHeader>
            <AlertDialogTitle>Turn off two-step verification?</AlertDialogTitle>
            <AlertDialogDescription>
              This removes your authenticator app(s): you&apos;ll sign in with your password (or an
              emailed code) only. Enter a code from your app to confirm. To turn it on again
              you&apos;ll scan a new QR code — if HR still allows it.
            </AlertDialogDescription>
          </AlertDialogHeader>
          {error ? (
            <Alert variant="destructive" role="alert">
              <CircleAlert aria-hidden />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          ) : null}
          <CodeInput id="turn-off-code" label="Authenticator code" disabled={pending} />
          <AlertDialogFooter>
            <AlertDialogCancel
              type="button"
              className={cn(buttonVariants({ variant: "outline" }), WRAP)}
              disabled={pending}
            >
              Keep it on
            </AlertDialogCancel>
            <Button type="submit" variant="destructive" className={WRAP} disabled={pending}>
              {pending ? <Loader2 className="animate-spin" aria-hidden /> : null}
              Turn off
            </Button>
          </AlertDialogFooter>
        </form>
      </AlertDialogContent>
    </AlertDialog>
  );
}
