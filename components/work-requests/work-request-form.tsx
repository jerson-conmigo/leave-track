"use client";

import { CircleAlert, Loader2 } from "lucide-react";
import { useId, useState } from "react";
import { toast } from "sonner";
import { submitWorkRequestAction } from "@/app/(app)/work-requests/actions";
import { ReadyFieldset } from "@/components/ui/ready-fieldset";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DateField } from "@/components/ui/date-field";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { classifyWorkDate, WORK_CLASSIFICATION_LABEL } from "@/lib/calendar/classify";
import type { HolidayKind } from "@/lib/data/types";
import {
  WORK_COMPENSATION_LABEL,
  WORK_COMPENSATIONS,
  type WorkCompensation,
} from "@/lib/work-requests/types";
import { SubmitWorkRequestSchema } from "@/lib/work-requests/validation";

const HINT: Record<WorkCompensation, string> = {
  cto: "Approved hours become CTO (time off in lieu): extra leave days you can take later.",
  cash: "HR/payroll decides the pay for this kind of day under your employment terms.",
};

/**
 * TASK-038 Phase B — "I worked on a weekend / rest day or a holiday". The day type is shown, not
 * chosen: it is worked out from the date and the holiday calendar (the same rule the server
 * applies — the server's answer is the one stored).
 */
export function WorkRequestForm({
  holidays,
}: {
  /** LIVE holidays (date + kind + name) for the read-only classification preview. */
  holidays: { date: string; kind: HolidayKind; name: string }[];
}) {
  const ids = { date: useId(), hours: useId(), reason: useId(), comp: useId(), cls: useId() };
  const [workDate, setWorkDate] = useState("");
  const [hours, setHours] = useState("");
  const [compensation, setCompensation] = useState<WorkCompensation | "">("");
  const [reason, setReason] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  const holiday = holidays.find((h) => h.date === workDate) ?? null;
  const classification = workDate ? classifyWorkDate(workDate, holiday) : null;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const parsed = SubmitWorkRequestSchema.safeParse({
      workDate,
      hours: hours.trim() === "" ? NaN : Number(hours),
      compensation,
      reason,
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Check the request.");
      return;
    }
    setPending(true);
    setError(null);
    const result = await submitWorkRequestAction(parsed.data);
    setPending(false);
    if (!result.success) {
      setError(result.error.message);
      return;
    }
    toast.success("Work request sent for approval");
    setWorkDate("");
    setHours("");
    setCompensation("");
    setReason("");
  }

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-4">
      <ReadyFieldset>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="grid gap-2">
            <Label htmlFor={ids.date}>Date you worked</Label>
            <DateField
              id={ids.date}
              value={workDate}
              disabled={pending}
              aria-describedby={ids.cls}
              onChange={(e) => setWorkDate(e.target.value)}
            />
            <p id={ids.cls} className="text-sm" aria-live="polite">
              {!workDate ? (
                <span className="text-muted-foreground">
                  The day type is filled in from the holiday calendar.
                </span>
              ) : classification ? (
                <Badge variant="secondary">
                  {WORK_CLASSIFICATION_LABEL[classification]}
                  {holiday ? ` — ${holiday.name}` : ""}
                </Badge>
              ) : (
                <span className="font-medium text-destructive">
                  An ordinary working day — work requests are for weekends, rest days and holidays.
                </span>
              )}
            </p>
          </div>
          <div className="grid gap-2">
            <Label htmlFor={ids.hours}>Hours worked</Label>
            <Input
              id={ids.hours}
              inputMode="decimal"
              value={hours}
              disabled={pending}
              onChange={(e) => setHours(e.target.value)}
            />
          </div>
        </div>

        <fieldset className="grid gap-2" aria-describedby={ids.comp}>
          <legend className="mb-1 text-sm font-medium">Compensation you&apos;d like</legend>
          {WORK_COMPENSATIONS.map((c) => (
            <label
              key={c}
              className="flex min-h-11 cursor-pointer items-start gap-3 rounded-md border p-3 has-[:checked]:border-primary has-[:focus-visible]:ring-[3px] has-[:focus-visible]:ring-ring/50 [fieldset:disabled_&]:cursor-not-allowed [fieldset:disabled_&]:opacity-50"
            >
              {/* The native radio stays focusable and announced; the 44px label is the target. */}
              <input
                type="radio"
                name="compensation"
                value={c}
                checked={compensation === c}
                disabled={pending}
                onChange={() => setCompensation(c)}
                className="peer sr-only"
              />
              <span
                aria-hidden
                className="mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full border border-input peer-checked:border-primary"
              >
                <span
                  className={`size-2 rounded-full ${compensation === c ? "bg-primary" : "bg-transparent"}`}
                />
              </span>
              <span>
                <span className="block text-sm font-medium">{WORK_COMPENSATION_LABEL[c]}</span>
                <span className="block text-xs text-muted-foreground">{HINT[c]}</span>
              </span>
            </label>
          ))}
          <p id={ids.comp} className="text-xs text-muted-foreground">
            Choose one. Your manager approves it; the app records the decision and never calculates
            pay.
          </p>
        </fieldset>

        <div className="grid gap-2">
          <Label htmlFor={ids.reason}>Why you worked</Label>
          <Textarea
            id={ids.reason}
            rows={3}
            value={reason}
            disabled={pending}
            onChange={(e) => setReason(e.target.value)}
          />
        </div>

        {error ? (
          <Alert variant="destructive">
            <CircleAlert aria-hidden />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        ) : null}

        <div className="flex justify-end">
          <Button type="submit" disabled={pending} className="w-full sm:w-auto">
            {pending ? <Loader2 className="animate-spin" aria-hidden /> : null}
            Send work request
          </Button>
        </div>
      </ReadyFieldset>
    </form>
  );
}
