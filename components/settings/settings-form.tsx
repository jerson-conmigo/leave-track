"use client";

import { CircleAlert, Loader2 } from "lucide-react";
import { useId, useState } from "react";
import { toast } from "sonner";
import { updateSettingAction } from "@/app/(app)/settings/actions";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  SETTING_DEFINITIONS,
  SETTING_KEYS,
  type SettingKey,
  type SettingValues,
} from "@/lib/settings/types";

/**
 * TASK-040 (HR Admin) — one card per setting: what it means, its allowed range, what a change
 * affects (always new things only), and Save. The server validates (AC1) and records the
 * change (AC2); its message is shown inline.
 */
export function SettingsForm({
  values,
  isSet,
}: {
  values: SettingValues;
  isSet: Record<SettingKey, boolean>;
}) {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      {SETTING_KEYS.map((key) => (
        <SettingCard key={key} settingKey={key} value={values[key]} isSet={isSet[key]} />
      ))}
    </div>
  );
}

function SettingCard({
  settingKey,
  value,
  isSet,
}: {
  settingKey: SettingKey;
  value: number | null;
  isSet: boolean;
}) {
  const d = SETTING_DEFINITIONS[settingKey];
  const ids = { input: useId(), help: useId(), error: useId() };
  const [draft, setDraft] = useState(value === null ? "" : String(value));
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    const n = draft.trim() === "" ? NaN : Number(draft);
    setPending(true);
    setError(null);
    const r = await updateSettingAction(settingKey, n);
    setPending(false);
    if (!r.success) {
      setError(r.error.message);
      return;
    }
    toast.success(`${d.label} saved`);
  }

  return (
    <Card className="py-5">
      <CardHeader className="px-5">
        <CardTitle className="text-base">{d.label}</CardTitle>
        <CardDescription id={ids.help}>
          {d.help} <span className="block pt-1">{d.appliesTo}</span>
        </CardDescription>
      </CardHeader>
      <CardContent className="px-5">
        <form onSubmit={save} noValidate className="flex flex-col gap-3">
          <div className="grid gap-2">
            <Label htmlFor={ids.input}>
              {d.label} ({d.unit}, {d.min}–{d.max})
            </Label>
            <Input
              id={ids.input}
              inputMode={d.integer ? "numeric" : "decimal"}
              value={draft}
              disabled={pending}
              aria-describedby={error ? `${ids.help} ${ids.error}` : ids.help}
              aria-invalid={error ? true : undefined}
              onChange={(e) => setDraft(e.target.value)}
            />
            <p className="text-xs text-muted-foreground">
              {isSet
                ? "Set by HR."
                : value === null
                  ? "Not set yet."
                  : "Default value (not changed yet)."}
            </p>
          </div>
          {error ? (
            <Alert variant="destructive" id={ids.error}>
              <CircleAlert aria-hidden />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          ) : null}
          <div className="flex justify-end">
            <Button type="submit" disabled={pending} className="w-full sm:w-auto">
              {pending ? <Loader2 className="animate-spin" aria-hidden /> : null}
              Save
              <span className="sr-only"> {d.label}</span>
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
