"use client";

import { CircleAlert, Loader2 } from "lucide-react";
import { useActionState } from "react";
import { type MfaStepState, verifyMfaAction } from "@/app/(public)/login/mfa/actions";
import { CodeInput } from "@/components/auth/code-input";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";

/** TASK-046 (AC1) — the authenticator code that completes signing in. The server re-checks all. */
export function MfaChallengeForm({ next }: { next?: string }) {
  const [state, formAction, pending] = useActionState<MfaStepState, FormData>(verifyMfaAction, {});
  return (
    <form action={formAction} className="flex flex-col gap-5">
      {state.error ? (
        <Alert variant="destructive" role="alert">
          <CircleAlert aria-hidden />
          <AlertDescription>{state.error}</AlertDescription>
        </Alert>
      ) : null}
      <CodeInput
        id="mfa-code"
        label="Authenticator code"
        hint="Open your authenticator app and enter the 6-digit code shown for LeaveTrack."
        disabled={pending}
      />
      {next ? <input type="hidden" name="next" value={next} /> : null}
      <Button type="submit" size="lg" disabled={pending}>
        {pending ? <Loader2 className="animate-spin" aria-hidden /> : null}
        {pending ? "Checking…" : "Verify and sign in"}
      </Button>
    </form>
  );
}
