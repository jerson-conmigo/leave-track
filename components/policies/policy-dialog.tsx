"use client";

import { CircleAlert, Loader2, TriangleAlert } from "lucide-react";
import { useId, useState } from "react";
import { toast } from "sonner";
import { schedulePolicyAction } from "@/app/(app)/policies/actions";
import { LeaveTypeBadge } from "@/components/leave/leave-type-badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { LeaveTypeName, PolicyCalendar, PolicyView } from "@/lib/data/types";
import { formatDayNumber, formatDays, formatMonth } from "@/lib/format";
import { addMonths, SchedulePolicySchema } from "@/lib/policies/validation";

/** Months offered: the current one only while it isn't accrued, then the next 12. */
export function effectiveMonths(calendar: PolicyCalendar): string[] {
  const first = calendar.currentMonthAccrued
    ? addMonths(calendar.currentPeriod, 1)
    : calendar.currentPeriod;
  return Array.from({ length: 13 }, (_, i) => addMonths(first, i));
}

type Option = { id: string; name: string };

type PolicyDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  calendar: PolicyCalendar;
  /** Change an existing (user, type); omitted = add a first policy. */
  row?: PolicyView | null;
  /** For "add": employees (never the HR Admin themself) and tracked types without a policy. */
  employees?: Option[];
  types?: (Option & { name: LeaveTypeName })[];
  existing?: ReadonlySet<string>;
  returnFocusTo?: HTMLElement | null;
};

/**
 * TASK-039 — schedule a rate: change one (user, type), or add a first policy. UX only; the
 * server re-validates and the database refuses an already-accrued or duplicate month. A rate
 * below an agreed upcoming recovery deduction shows a warning but can still be saved.
 */
export function PolicyDialog({
  open,
  onOpenChange,
  calendar,
  row,
  employees = [],
  types = [],
  existing = new Set(),
  returnFocusTo,
}: PolicyDialogProps) {
  const ids = { user: useId(), type: useId(), rate: useId(), month: useId(), hint: useId() };
  const [months] = useState(() => effectiveMonths(calendar));
  const [userId, setUserId] = useState(row?.userId ?? "");
  const [leaveTypeId, setLeaveTypeId] = useState(row?.leaveTypeId ?? "");
  const [rate, setRate] = useState(() =>
    row?.accrualPerMonth != null ? formatDayNumber(row.accrualPerMonth) : "",
  );
  const [month, setMonth] = useState(months[0]!);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  const adding = !row;
  const freeTypes = types.filter((t) => !existing.has(`${userId}:${t.id}`));
  const rateN = rate.trim() === "" ? NaN : Number(rate);
  const below = (row?.upcomingRecoveries ?? []).filter(
    (r) => r.period >= month && Number.isFinite(rateN) && r.amount > rateN,
  );

  function handleOpenChange(next: boolean) {
    if (pending) return;
    if (!next) setError(null);
    onOpenChange(next);
  }

  async function confirm() {
    const parsed = SchedulePolicySchema.safeParse({
      userId,
      leaveTypeId,
      accrualPerMonth: rateN,
      effectiveFrom: month,
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Check the policy.");
      return;
    }
    setPending(true);
    setError(null);
    const result = await schedulePolicyAction(parsed.data);
    setPending(false);
    if (!result.success) {
      setError(result.error.message);
      return;
    }
    toast.success(adding ? "Policy added" : "Rate scheduled");
    for (const w of result.warnings) toast.warning(w.message);
    onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent
        className="max-h-[90dvh] overflow-y-auto sm:max-w-lg"
        onCloseAutoFocus={(event) => {
          event.preventDefault();
          const target = returnFocusTo?.isConnected
            ? returnFocusTo
            : document.getElementById("main");
          target?.focus();
        }}
      >
        <DialogHeader>
          <DialogTitle>{adding ? "Add a policy" : "Change the accrual rate"}</DialogTitle>
          <DialogDescription>
            {adding
              ? "Choose an employee and a leave type that tracks a balance, the days they accrue each month and when it starts."
              : `${row.userName}'s new monthly accrual applies from the month you choose. Months already accrued never change.`}
          </DialogDescription>
        </DialogHeader>

        {row ? (
          <div className="flex flex-wrap items-center gap-2 rounded-md bg-muted/60 p-3 text-sm">
            <LeaveTypeBadge type={row.leaveType} />
            <span className="font-medium">
              {row.accrualPerMonth === null
                ? "No rate in effect yet"
                : `Now ${formatDays(row.accrualPerMonth)} a month`}
            </span>
            {row.scheduled ? (
              <span className="text-muted-foreground">
                · {formatDays(row.scheduled.accrualPerMonth)} from{" "}
                {formatMonth(row.scheduled.effectiveFrom)}
              </span>
            ) : null}
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="grid gap-2">
              <Label htmlFor={ids.user}>Employee</Label>
              <Select
                value={userId}
                onValueChange={(v) => {
                  setUserId(v);
                  setLeaveTypeId("");
                }}
                disabled={pending}
              >
                <SelectTrigger id={ids.user} className="w-full">
                  <SelectValue placeholder="Choose an employee" />
                </SelectTrigger>
                <SelectContent>
                  {employees.map((e) => (
                    <SelectItem key={e.id} value={e.id}>
                      {e.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label htmlFor={ids.type}>Leave type</Label>
              <Select
                value={leaveTypeId}
                onValueChange={setLeaveTypeId}
                disabled={pending || !userId || freeTypes.length === 0}
              >
                <SelectTrigger id={ids.type} className="w-full">
                  <SelectValue
                    placeholder={
                      userId && freeTypes.length === 0 ? "Every type has a policy" : "Choose a type"
                    }
                  />
                </SelectTrigger>
                <SelectContent>
                  {freeTypes.map((t) => (
                    <SelectItem key={t.id} value={t.id}>
                      {t.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="grid gap-2">
            <Label htmlFor={ids.rate}>Days accrued per month</Label>
            <Input
              id={ids.rate}
              inputMode="decimal"
              value={rate}
              disabled={pending}
              onChange={(e) => setRate(e.target.value)}
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor={ids.month}>Takes effect from</Label>
            <Select value={month} onValueChange={setMonth} disabled={pending}>
              <SelectTrigger
                id={ids.month}
                className="w-full"
                aria-describedby={calendar.currentMonthAccrued ? ids.hint : undefined}
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {months.map((p) => (
                  <SelectItem key={p} value={p}>
                    {formatMonth(p)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {calendar.currentMonthAccrued ? (
              <p id={ids.hint} className="text-xs text-muted-foreground">
                {formatMonth(calendar.currentPeriod)} has already been accrued, so the earliest
                month is {formatMonth(months[0]!)}.
              </p>
            ) : null}
          </div>
        </div>

        {below.length > 0 ? (
          <Alert role="status">
            <TriangleAlert aria-hidden />
            <AlertTitle>Below an agreed recovery</AlertTitle>
            <AlertDescription>
              {below
                .map((r) => `${formatDays(r.amount)} is deducted in ${formatMonth(r.period)}`)
                .join("; ")}
              . The agreed amounts still apply, so the balance will go down in those months. You can
              still save this rate.
            </AlertDescription>
          </Alert>
        ) : null}

        {error ? (
          <Alert variant="destructive">
            <CircleAlert aria-hidden />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        ) : null}

        <DialogFooter>
          <Button variant="outline" onClick={() => handleOpenChange(false)} disabled={pending}>
            Cancel
          </Button>
          <Button onClick={confirm} disabled={pending}>
            {pending ? <Loader2 className="animate-spin" aria-hidden /> : null}
            {adding ? "Add policy" : "Schedule rate"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
