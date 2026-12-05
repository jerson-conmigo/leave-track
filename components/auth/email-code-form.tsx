"use client";

import { CircleAlert, Loader2, MailCheck } from "lucide-react";
import { useActionState, useState } from "react";
import {
  type EmailCodeState,
  sendEmailCodeAction,
  verifyEmailCodeAction,
} from "@/app/(public)/login/actions";
import { CodeInput } from "@/components/auth/code-input";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

/**
 * TASK-046 (US-14 AC2) — sign in with an emailed one-time code: email → code. The message after
 * sending is the same whether or not the address has an account. Codes work once and expire
 * (the provider enforces both). HR Admins and anyone with an authenticator app still enter an
 * authenticator code next.
 */
export function EmailCodeForm({ next }: { next?: string }) {
  const [sendState, sendAction, sending] = useActionState<EmailCodeState, FormData>(
    sendEmailCodeAction,
    {},
  );
  const [verifyState, verifyAction, verifying] = useActionState<EmailCodeState, FormData>(
    verifyEmailCodeAction,
    {},
  );
  // "Use a different email": back to step 1 until a code is sent again.
  const [editing, setEditing] = useState(false);
  const sentTo = editing ? undefined : sendState.sentTo;

  if (!sentTo) {
    return (
      <form
        action={(fd) => {
          setEditing(false);
          sendAction(fd);
        }}
        className="flex flex-col gap-5"
      >
        {sendState.error ? (
          <Alert variant="destructive" role="alert">
            <CircleAlert aria-hidden />
            <AlertDescription>{sendState.error}</AlertDescription>
          </Alert>
        ) : null}
        <div className="grid gap-2">
          <Label htmlFor="code-email">Work email</Label>
          <Input
            id="code-email"
            name="email"
            type="email"
            autoComplete="username"
            placeholder="you@company.com"
            required
            maxLength={320}
            disabled={sending}
          />
        </div>
        <Button type="submit" size="lg" disabled={sending}>
          {sending ? <Loader2 className="animate-spin" aria-hidden /> : null}
          {sending ? "Sending…" : "Email me a code"}
        </Button>
      </form>
    );
  }

  return (
    <form action={verifyAction} className="flex flex-col gap-5">
      <Alert role="status">
        <MailCheck aria-hidden />
        <AlertDescription className="wrap-anywhere">
          If {sentTo} belongs to a LeaveTrack account, a 6-digit code is on its way. It works once
          and expires in 10 minutes.
        </AlertDescription>
      </Alert>
      {verifyState.error ? (
        <Alert variant="destructive" role="alert">
          <CircleAlert aria-hidden />
          <AlertDescription>{verifyState.error}</AlertDescription>
        </Alert>
      ) : null}
      <CodeInput id="email-code" label="Code from the email" disabled={verifying} />
      <input type="hidden" name="email" value={sentTo} />
      {next ? <input type="hidden" name="next" value={next} /> : null}
      <Button type="submit" size="lg" disabled={verifying}>
        {verifying ? <Loader2 className="animate-spin" aria-hidden /> : null}
        {verifying ? "Signing in…" : "Sign in"}
      </Button>
      <Button
        type="button"
        variant="link"
        className="h-auto min-h-11 self-start px-0 md:min-h-0"
        onClick={() => setEditing(true)}
        disabled={verifying}
      >
        Use a different email or send a new code
      </Button>
    </form>
  );
}
