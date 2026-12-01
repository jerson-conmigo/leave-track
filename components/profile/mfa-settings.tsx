"use client";

import { ShieldCheck, Smartphone } from "lucide-react";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import {
  confirmAuthenticatorAction,
  removeAuthenticatorAction,
  startAuthenticatorAction,
} from "@/app/(app)/profile/actions";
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
import { Button, buttonVariants } from "@/components/ui/button";
import { formatDateTime } from "@/lib/format";
import type { TotpFactor } from "@/lib/mfa/types";
import { cn } from "@/lib/utils";

/** Wraps at 200% text on a 320px screen instead of widening the page; ≥ 44px on touch. */
const WRAP = "h-auto min-h-11 max-w-full whitespace-normal md:min-h-9";

/**
 * TASK-046 — your authenticator apps: add one (optional for Employees and Managers, mandatory
 * for HR Admins) or remove one. An HR Admin can't remove their last one (the server refuses too).
 */
export function MfaSettings({ factors, hrAdmin }: { factors: TotpFactor[]; hrAdmin: boolean }) {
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
          : "Off — you sign in with your password or an emailed code only."}
      </p>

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
