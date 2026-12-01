"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { CircleAlert, Loader2, TriangleAlert } from "lucide-react";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { DateRangeField } from "@/components/leave/date-range-field";
import { leaveTypeMeta } from "@/components/leave/leave-type-badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { mockSubmit } from "@/lib/data/mock/actions";
import type { ActionResult, BalanceSummary, LeaveType } from "@/lib/data/types";
import { businessDays } from "@/lib/calendar/business-days";
import { leaveTypeLabel } from "@/lib/leave-types/labels";
import type { CalendarHoliday } from "@/lib/calendar/day-kind";
import { formatDayNumber, formatDays } from "@/lib/format";
import {
  leaveRequestSchema,
  MAX_REQUEST_DAYS,
  type LeaveRequestInput,
} from "@/lib/validation/leave-request";

type RequestFormProps = {
  leaveTypes: LeaveType[];
  /** TASK-040: HR's longest request, in calendar days (default 90). The server re-checks. */
  maxRequestDays?: number;
  /** Current balances — drive the non-blocking over-balance warning (US-01 AC3). */
  balances: BalanceSummary[];
  /**
   * Submit handler — the page passes `submitLeaveRequestAction` (TASK-011), which
   * re-validates server-side. The default (`mockSubmit`) persists nothing and
   * exists only for isolated rendering.
   */
  onSubmit?: (values: LeaveRequestInput) => Promise<ActionResult>;
  /**
   * TASK-038: LIVE holiday dates (YYYY-MM-DD) — the preview counts business days with the SAME
   * rule as the server (lib/calendar/business-days.ts). The server's count is what is stored.
   */
  /** TASK-061: LIVE holidays with name and type (the calendar shows them; no HR metadata). */
  holidays?: readonly CalendarHoliday[];
};

const EMPTY: LeaveRequestInput = { leaveTypeId: "", startDate: "", endDate: "", reason: "" };

export function RequestForm({
  leaveTypes,
  balances,
  onSubmit = mockSubmit,
  holidays = [],
  maxRequestDays = MAX_REQUEST_DAYS,
}: RequestFormProps) {
  const form = useForm<LeaveRequestInput>({
    resolver: zodResolver(leaveRequestSchema(maxRequestDays)),
    defaultValues: EMPTY,
    mode: "onTouched",
  });

  const [leaveTypeId, startDate, endDate] = useWatch({
    control: form.control,
    name: ["leaveTypeId", "startDate", "endDate"],
  });

  const balance = balances.find((b) => b.leaveType.id === leaveTypeId);
  const rangeValid = !!startDate && !!endDate && endDate >= startDate;
  const holidayDates = holidays.map((h) => h.date);
  const days = rangeValid ? businessDays(startDate, endDate, holidayDates) : 0;
  // TASK-027: date-picker hints only (the form is noValidate; the server decides). Earliest start =
  // today minus the selected type's allowance; latest end = start + 89 days (90 inclusive).
  const selectedType = leaveTypes.find((t) => t.id === leaveTypeId);
  const earliestStart = shiftLocalDate(localToday(), -(selectedType?.maxBackdateDays ?? 0));
  const latestEnd = startDate ? shiftLocalDate(startDate, maxRequestDays - 1) : undefined;
  // Untracked types (Unpaid) are never balance-checked (US-08 AC2).
  const afterRequest = balance?.available != null && days > 0 ? balance.available - days : null;
  const overBy =
    balance?.available != null && days > balance.available ? days - balance.available : 0;

  async function handleSubmit(values: LeaveRequestInput) {
    const result = await onSubmit(values);
    if (!result.success) {
      form.setError("root", { message: result.error.message });
      return;
    }
    const overBalance = result.warnings?.some((w) => w.code === "EXCEEDS_BALANCE");
    toast.success("Request sent for approval", {
      description: overBalance
        ? "It's more than your available balance, so HR will review it for an override."
        : "You'll see the decision under My requests.",
    });
    form.reset(EMPTY);
  }

  const { isSubmitting, errors } = form.formState;

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(handleSubmit)}
        noValidate
        aria-describedby={errors.root ? "form-error" : undefined}
        className="flex flex-col gap-5"
      >
        {errors.root ? (
          <Alert variant="destructive" id="form-error">
            <CircleAlert aria-hidden />
            <AlertTitle>Couldn&apos;t send your request</AlertTitle>
            <AlertDescription>{errors.root.message}</AlertDescription>
          </Alert>
        ) : null}

        <FormField
          control={form.control}
          name="leaveTypeId"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Leave type</FormLabel>
              <Select onValueChange={field.onChange} value={field.value} disabled={isSubmitting}>
                <FormControl>
                  <SelectTrigger className="w-full" onBlur={field.onBlur}>
                    <SelectValue placeholder="Choose a leave type" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {leaveTypes.map((t) => {
                    const meta = leaveTypeMeta(t.name); // B25: neutral for unknown types
                    const Icon = meta.icon;
                    const avail = balances.find((b) => b.leaveType.id === t.id)?.available;
                    return (
                      <SelectItem key={t.id} value={t.id}>
                        <Icon aria-hidden className={meta.text} />
                        {leaveTypeLabel(t.name, { long: true })}
                        <span className="text-muted-foreground">
                          {avail == null ? "· not tracked" : `· ${formatDays(avail)} available`}
                        </span>
                      </SelectItem>
                    );
                  })}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="grid gap-5 sm:grid-cols-2">
          <FormField
            control={form.control}
            name="startDate"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Start date</FormLabel>
                <FormControl>
                  <Input type="date" min={earliestStart} disabled={isSubmitting} {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="endDate"
            render={({ field }) => (
              <FormItem>
                <FormLabel>End date</FormLabel>
                <FormControl>
                  <Input
                    type="date"
                    min={startDate || undefined}
                    max={latestEnd}
                    disabled={isSubmitting}
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        {/* TASK-060: the same range on a calendar — weekends / holidays muted, still selectable. */}
        <DateRangeField
          startDate={startDate}
          endDate={endDate}
          holidays={holidays}
          minDate={earliestStart}
          disabled={isSubmitting}
          onChange={(start, end) => {
            form.setValue("startDate", start, { shouldValidate: true, shouldTouch: true });
            form.setValue("endDate", end, { shouldValidate: true, shouldTouch: true });
          }}
        />

        {days > 0 ? (
          <div className="-mt-2 text-sm" aria-live="polite">
            <p className="text-muted-foreground">
              {formatDays(days)} requested (working days — weekends and holidays aren&apos;t
              counted)
            </p>
            {/* TASK-061 (AC4): a preview of the balance this request would leave — `available`
                already subtracts pending requests; untracked types (Unpaid) have none. A
                non-accruing type (CTO) can't go below zero: its alert below says so instead. */}
            {afterRequest !== null && (afterRequest >= 0 || balance?.leaveType.accrues) ? (
              <p>
                Available after this request:{" "}
                <span className="font-medium">
                  {formatDayNumber(afterRequest)} {Math.abs(afterRequest) === 1 ? "day" : "days"}
                </span>{" "}
                of {balance!.leaveType.name}
                {afterRequest < 0 ? " (below zero — HR will review it)" : ""}
              </p>
            ) : null}
          </div>
        ) : rangeValid ? (
          <p className="-mt-2 text-sm font-medium text-destructive" aria-live="polite">
            These dates have no working days (only weekends or holidays).
          </p>
        ) : null}

        {overBy > 0 && balance && !balance.leaveType.accrues ? (
          // TASK-059 (AC7): a non-accruing balance (CTO) has no override — the server refuses it.
          <Alert variant="destructive" role="status">
            <CircleAlert aria-hidden />
            <AlertTitle>Not enough {balance.leaveType.name}</AlertTitle>
            <AlertDescription>
              You have {formatDays(Math.max(balance.available ?? 0, 0))} of {balance.leaveType.name}{" "}
              available. {balance.leaveType.name} can&apos;t go below zero — choose fewer days.
            </AlertDescription>
          </Alert>
        ) : overBy > 0 && balance ? (
          <Alert
            className="border-status-pending-foreground/30 bg-status-pending text-status-pending-foreground"
            role="status"
          >
            <TriangleAlert aria-hidden />
            <AlertTitle>This is more than your {balance.leaveType.name} balance</AlertTitle>
            <AlertDescription className="text-status-pending-foreground">
              You&apos;re requesting {formatDays(overBy)} more than you have available. You can
              still submit — HR will review it for an override.
            </AlertDescription>
          </Alert>
        ) : null}

        <FormField
          control={form.control}
          name="reason"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Reason</FormLabel>
              <FormControl>
                <Textarea
                  rows={4}
                  placeholder="e.g. Family trip"
                  disabled={isSubmitting}
                  {...field}
                />
              </FormControl>
              <FormDescription>Your manager sees this when reviewing the request.</FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Button
            type="button"
            variant="outline"
            disabled={isSubmitting}
            onClick={() => form.reset(EMPTY)}
          >
            Clear
          </Button>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? <Loader2 className="animate-spin" aria-hidden /> : null}
            {isSubmitting ? "Sending…" : "Submit request"}
          </Button>
        </div>
      </form>
    </Form>
  );
}

/** The browser's local date, YYYY-MM-DD (a picker hint; the server uses UTC). */
function localToday(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

/** YYYY-MM-DD shifted by `days` calendar days. */
function shiftLocalDate(date: string, days: number): string {
  return new Date(Date.parse(`${date}T00:00:00Z`) + days * 86_400_000).toISOString().slice(0, 10);
}
