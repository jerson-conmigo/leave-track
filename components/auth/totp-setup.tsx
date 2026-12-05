"use client";

import { CircleAlert, CircleCheck, Loader2, QrCode } from "lucide-react";
import { useActionState, useState } from "react";
import { CodeInput } from "@/components/auth/code-input";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import type { MfaFormState, StartEnrolmentResult, TotpEnrolment } from "@/lib/mfa/types";

type TotpSetupProps = {
  /** Server action: create the (unverified) authenticator app and return its QR code. */
  start: () => Promise<StartEnrolmentResult>;
  /** Server action: check the first code (form fields `factorId`, `code`, optional `next`). */
  confirm: (prev: MfaFormState, formData: FormData) => Promise<MfaFormState>;
  next?: string;
  startLabel: string;
  submitLabel: string;
  /** Shown once `confirm` reports done (Profile; the sign-in step redirects instead). */
  doneMessage?: string;
};

/** The secret in groups of four, easier to type into an authenticator app by hand. */
const grouped = (secret: string) => secret.match(/.{1,4}/g)?.join(" ") ?? secret;

/**
 * TASK-046 (AC2) — add an authenticator app: scan the QR code (or type the key), then enter the
 * first code to prove it works. Used by the first-use sign-in step and by Profile.
 */
export function TotpSetup({
  start,
  confirm,
  next,
  startLabel,
  submitLabel,
  doneMessage,
}: TotpSetupProps) {
  const [enrolment, setEnrolment] = useState<TotpEnrolment | null>(null);
  const [starting, setStarting] = useState(false);
  const [startError, setStartError] = useState<string | null>(null);
  const [state, formAction, pending] = useActionState<MfaFormState, FormData>(confirm, {});

  async function begin() {
    setStarting(true);
    setStartError(null);
    const r = await start();
    setStarting(false);
    if (r.ok) setEnrolment(r.enrolment);
    else setStartError(r.error);
  }

  if (state.done && doneMessage) {
    return (
      <Alert role="status">
        <CircleCheck aria-hidden />
        <AlertDescription>{doneMessage}</AlertDescription>
      </Alert>
    );
  }

  if (!enrolment) {
    return (
      <div className="flex flex-col gap-3">
        {startError ? (
          <Alert variant="destructive" role="alert">
            <CircleAlert aria-hidden />
            <AlertDescription>{startError}</AlertDescription>
          </Alert>
        ) : null}
        <Button type="button" onClick={begin} disabled={starting} className="self-start">
          {starting ? <Loader2 className="animate-spin" aria-hidden /> : <QrCode aria-hidden />}
          {starting ? "Preparing…" : startLabel}
        </Button>
      </div>
    );
  }

  return (
    <form action={formAction} className="flex flex-col gap-5">
      <ol className="flex list-decimal flex-col gap-4 pl-5 text-sm">
        <li>
          <p>
            Open an authenticator app on your phone (for example Google Authenticator, Microsoft
            Authenticator or 1Password) and scan this QR code.
          </p>
          {/* White background in both themes: QR scanners need dark-on-light. */}
          {/* eslint-disable-next-line @next/next/no-img-element -- a data: URI from the provider */}
          <img
            src={enrolment.qrDataUri}
            alt="QR code to add LeaveTrack to your authenticator app"
            width={176}
            height={176}
            className="mt-3 rounded-md border bg-white p-2"
          />
          <p className="mt-3 text-muted-foreground">Can&apos;t scan it? Enter this key instead:</p>
          <code className="mt-1 block rounded-md bg-muted px-3 py-2 font-mono text-sm break-all">
            {grouped(enrolment.secret)}
          </code>
        </li>
        <li>
          <p>Enter the 6-digit code the app shows for LeaveTrack.</p>
        </li>
      </ol>
      {state.error ? (
        <Alert variant="destructive" role="alert">
          <CircleAlert aria-hidden />
          <AlertDescription>{state.error}</AlertDescription>
        </Alert>
      ) : null}
      <CodeInput id="totp-setup-code" label="Code from the app" disabled={pending} />
      <input type="hidden" name="factorId" value={enrolment.factorId} />
      {next ? <input type="hidden" name="next" value={next} /> : null}
      <Button type="submit" size="lg" disabled={pending} className="sm:self-start">
        {pending ? <Loader2 className="animate-spin" aria-hidden /> : null}
        {pending ? "Checking…" : submitLabel}
      </Button>
    </form>
  );
}
