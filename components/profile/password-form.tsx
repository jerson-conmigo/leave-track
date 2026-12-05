"use client";

import { CircleAlert, CircleCheck, Eye, EyeOff, Loader2 } from "lucide-react";
import { useId, useState } from "react";
import { changePasswordAction } from "@/app/(app)/profile/actions";
import { ReadyFieldset } from "@/components/ui/ready-fieldset";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PASSWORD_MAX, PASSWORD_MIN } from "@/lib/validation/auth";

type Field = "currentPassword" | "password" | "confirm";

/**
 * TASK-044 — change your password: the current one (re-authentication, AC1), then a new one
 * twice. On success this session stays signed in and every other one is signed out (AC2).
 * The server validates everything again.
 */
export function PasswordForm() {
  const ids = { currentPassword: useId(), password: useId(), confirm: useId(), hint: useId() };
  const [values, setValues] = useState<Record<Field, string>>({
    currentPassword: "",
    password: "",
    confirm: "",
  });
  const [shown, setShown] = useState<Record<Field, boolean>>({
    currentPassword: false,
    password: false,
    confirm: false,
  });
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [pending, setPending] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setPending(true);
    setError(null);
    setDone(false);
    const r = await changePasswordAction(values);
    setPending(false);
    if (!r.success) {
      setError(r.error.message);
      return;
    }
    setValues({ currentPassword: "", password: "", confirm: "" });
    setDone(true);
  }

  const field = (key: Field, label: string, autoComplete: string, describedBy?: string) => (
    <div className="grid gap-2">
      <Label htmlFor={ids[key]}>{label}</Label>
      <div className="flex gap-2">
        <Input
          id={ids[key]}
          type={shown[key] ? "text" : "password"}
          autoComplete={autoComplete}
          value={values[key]}
          disabled={pending}
          aria-describedby={describedBy}
          onChange={(e) => setValues((v) => ({ ...v, [key]: e.target.value }))}
        />
        <Button
          type="button"
          variant="outline"
          size="icon"
          className="size-11 shrink-0 md:size-9"
          aria-label={`${shown[key] ? "Hide" : "Show"} ${label.toLowerCase()}`}
          aria-pressed={shown[key]}
          onClick={() => setShown((s) => ({ ...s, [key]: !s[key] }))}
        >
          {shown[key] ? <EyeOff aria-hidden /> : <Eye aria-hidden />}
        </Button>
      </div>
    </div>
  );

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-4">
      <ReadyFieldset>
        {field("currentPassword", "Current password", "current-password")}
        {field("password", "New password", "new-password", ids.hint)}
        <p id={ids.hint} className="-mt-2 text-xs text-muted-foreground">
          {PASSWORD_MIN} to {PASSWORD_MAX} characters, different from your current password.
        </p>
        {field("confirm", "Repeat the new password", "new-password")}
        {error ? (
          <Alert variant="destructive">
            <CircleAlert aria-hidden />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        ) : null}
        {done ? (
          <Alert role="status">
            <CircleCheck aria-hidden />
            <AlertDescription>
              Password changed. You&apos;ve been signed out on your other devices.
            </AlertDescription>
          </Alert>
        ) : null}
        <div className="flex justify-end">
          <Button type="submit" disabled={pending} className="w-full sm:w-auto">
            {pending ? <Loader2 className="animate-spin" aria-hidden /> : null}
            Change password
          </Button>
        </div>
      </ReadyFieldset>
    </form>
  );
}
