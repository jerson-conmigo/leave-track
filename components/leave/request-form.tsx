"use client";

import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { CircleAlert, Loader2, TriangleAlert } from "lucide-react";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { DateRangeField } from "@/components/leave/date-range-field";
import { leaveTypeMeta } from "@/components/leave/leave-type-badge";
import { ReadyFieldset } from "@/components/ui/ready-fieldset";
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
import { DateField } from "@/components/ui/date-field";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { latestEndFor } from "@/lib/calendar/range-selection";
import { isTooLongToCount, usableDate } from "@/lib/calendar/usable-date";
import { mockSubmit } from "@/lib/data/mock/actions";
import type { ActionResult, BalanceSummary, LeaveType } from "@/lib/data/types";
import { businessDays } from "@/lib/calendar/business-days";
import { leaveTypeLabel } from "@/lib/leave-types/labels";
import type { CalendarHoliday } from "@/lib/calendar/day-kind";
import { addDays } from "@/lib/data/decimal";
import { formatDayNumber, formatDays } from "@/lib/format";
import { phtToday } from "@/lib/time";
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
  // TASK-077: a date the page can't compute with (year 20271, 9999, 0202) is validated as an
  // unusable one — "Enter a valid … date." — while the box keeps what was typed. The shared
  // schema and the server are unchanged.
  const check = zodResolver(leaveRequestSchema(maxRequestDays));
  const masked = (value: string) => (value && !usableDate(value) ? "unusable" : value);
  const form = useForm<LeaveRequestInput>({
    resolver: (values, context, options) =>
      check(
        { ...values, startDate: masked(values.startDate), endDate: masked(values.endDate) },
        context,
        options,
      ),
    defaultValues: EMPTY,
    mode: "onTouched",
  });

  // TASK-077: while a year is still being typed a date box reads 0002, 0020, 0202. Hold its message
  // until it is left (or Enter is pressed); validation and Submit are not affected.
  const [typingIn, setTypingIn] = useState<"startDate" | "endDate" | null>(null);
  // Also while a segment has just been emptied (Backspace): the box reads "" while you are in it.
  const midYear = (name: "startDate" | "endDate", value: string) =>
    typingIn === name && (value === "" || value.startsWith("0"));
  const typingProps = (field: {
    name: "startDate" | "endDate";
    value: string;
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
    onBlur: () => void;
  }) => ({
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => {
      setTypingIn(field.name);
      field.onChange(e);
    },
    onBlur: () => {
      setTypingIn(null);
      field.onBlur();
    },
    onKeyDown: (e: React.KeyboardEvent) => {
      if (e.key === "Enter") setTypingIn(null);
    },
    ...(midYear(field.name, field.value) ? { "aria-invalid": false } : {}),
  });

  const [leaveTypeId, typedStart, typedEnd] = useWatch({
    control: form.control,
    name: ["leaveTypeId", "startDate", "endDate"],
  });

  // Everything computed or drawn from the dates uses only usable ones.
  const startDate = usableDate(typedStart);
  const endDate = usableDate(typedEnd);

  const balance = balances.find((b) => b.leaveType.id === leaveTypeId);
  const rangeValid =
    !!startDate && !!endDate && endDate >= startDate && !isTooLongToCount(startDate, endDate);
  const holidayDates = holidays.map((h) => h.date);
  const days = rangeValid ? businessDays(startDate, endDate, holidayDates) : 0;
  // TASK-027: date-picker hints only (the form is noValidate; the server decides). Earliest start =
  // today minus the selected type's allowance; latest end = start + 89 days (90 inclusive).
  const selectedType = leaveTypes.find((t) => t.id === leaveTypeId);
  const earliestStart = shiftLocalDate(phtToday(), -(selectedType?.maxBackdateDays ?? 0));
  // Capped at the last date the page accepts (TASK-077).
  const latestEnd = startDate ? latestEndFor(startDate, maxRequestDays) || undefined : undefined;
  // Untracked types (Unpaid) are never balance-checked (US-08 AC2).
  // TASK-084: an accruing balance never goes below zero — days beyond it are recorded as unpaid.
  const available = balance?.available ?? null;
  const overBy = available !== null && days > available ? addDays(days, -available) : 0;
  const afterRequest =
    available !== null && days > 0 ? Math.max(addDays(available, -days), 0) : null;
  const paidDays = addDays(days, -overBy);

  async function handleSubmit(values: LeaveRequestInput) {
    const result = await onSubmit(values);
    if (!result.success) {
      form.setError("root", { message: result.error.message });
      return;
    }
    const unpaid = result.unpaidDays ?? 0;
    toast.success("Request sent for approval", {
      description:
        unpaid > 0
          ? `${formatDays(unpaid)} of it ${unpaid === 1 ? "is" : "are"} unpaid, because it's beyond your balance.`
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
        <ReadyFieldset>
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
                      // TASK-084: a tracked type with nothing available can't be requested — use
                      // Unpaid for those days (the server refuses it as well).
                      const none = avail != null && avail <= 0;
                      return (
                        <SelectItem key={t.id} value={t.id} disabled={none}>
                          <Icon aria-hidden className={meta.text} />
                          {leaveTypeLabel(t.name, { long: true })}
                          <span className="text-muted-foreground">
                            {avail == null
                              ? "· not tracked"
                              : none
                                ? "· none available"
                                : `· ${formatDays(avail)} available`}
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

          {/* TASK-071: one date-range area — start, end and counted days, then the calendar. */}
          <div role="group" aria-labelledby="leave-dates" className="flex flex-col gap-5">
            <p id="leave-dates" className="text-sm font-semibold">
              Leave dates
            </p>
            <div className="grid items-start gap-5 sm:grid-cols-3">
              <FormField
                control={form.control}
                name="startDate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Start date</FormLabel>
                    <FormControl>
                      <DateField
                        min={earliestStart}
                        disabled={isSubmitting}
                        {...field}
                        {...typingProps(field)}
                      />
                    </FormControl>
                    {midYear(field.name, field.value) ? null : <FormMessage />}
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
                      <DateField
                        min={startDate || undefined}
                        max={latestEnd}
                        disabled={isSubmitting}
                        {...field}
                        {...typingProps(field)}
                      />
                    </FormControl>
                    {midYear(field.name, field.value) ? null : <FormMessage />}
                  </FormItem>
                )}
              />
              <div className="flex flex-col gap-2">
                <p className="text-sm font-medium">Counted</p>
                {days > 0 ? (
                  <div className="text-sm" aria-live="polite">
                    <p className="text-muted-foreground">
                      {formatDays(days)} requested (working days — weekends and holidays aren&apos;t
                      counted)
                    </p>
                    {/* TASK-061 (AC4): a preview of the balance this request would leave — `available`
                already subtracts pending requests; untracked types (Unpaid) have none. A
                non-accruing type (CTO) can't go below zero: its alert below says so instead. */}
                    {afterRequest !== null && overBy === 0 ? (
                      <p>
                        Available after this request:{" "}
                        <span className="font-medium">
                          {formatDayNumber(afterRequest)} {afterRequest === 1 ? "day" : "days"}
                        </span>{" "}
                        of {balance!.leaveType.name}
                      </p>
                    ) : null}
                    {overBy > 0 && balance?.leaveType.accrues ? (
                      <p>
                        <span className="font-medium">
                          {formatDays(paidDays)} paid + {formatDays(overBy)} unpaid
                        </span>{" "}
                        ({balance.leaveType.name} left after this request: none)
                      </p>
                    ) : null}
                  </div>
                ) : rangeValid ? (
                  <p className="text-sm font-medium text-destructive" aria-live="polite">
                    These dates have no working days (only weekends or holidays).
                  </p>
                ) : (
                  <p className="text-sm text-muted-foreground">—</p>
                )}
              </div>
            </div>

            {/* TASK-060: the same range on a calendar — weekends / holidays muted, still selectable. */}
            <DateRangeField
              startDate={startDate}
              endDate={endDate}
              holidays={holidays}
              minDate={earliestStart}
              maxDays={maxRequestDays}
              disabled={isSubmitting}
              submitCount={form.formState.submitCount}
              onChange={(start, end) => {
                form.setValue("startDate", start, { shouldValidate: true, shouldTouch: true });
                form.setValue("endDate", end, { shouldValidate: true, shouldTouch: true });
              }}
            />
          </div>

          {overBy > 0 && balance && !balance.leaveType.accrues ? (
            // TASK-059 (AC7): a non-accruing balance (CTO) has no override — the server refuses it.
            <Alert variant="destructive" role="status">
              <CircleAlert aria-hidden />
              <AlertTitle>Not enough {balance.leaveType.name}</AlertTitle>
              <AlertDescription>
                You have {formatDays(Math.max(balance.available ?? 0, 0))} of{" "}
                {balance.leaveType.name} available. {balance.leaveType.name} can&apos;t go below
                zero — choose fewer days.
              </AlertDescription>
            </Alert>
          ) : overBy > 0 && balance ? (
            <Alert
              className="border-status-pending-foreground/30 bg-status-pending text-status-pending-foreground"
              role="status"
            >
              <TriangleAlert aria-hidden />
              <AlertTitle>Part of this request will be unpaid</AlertTitle>
              <AlertDescription className="text-status-pending-foreground">
                You&apos;re requesting {formatDays(overBy)} more than your {balance.leaveType.name}{" "}
                balance, so those days are recorded as unpaid leave. The rest,{" "}
                {formatDays(paidDays)}, comes from your {balance.leaveType.name} balance.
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
                <FormDescription>
                  Your manager sees this when reviewing the request.
                </FormDescription>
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
        </ReadyFieldset>
      </form>
    </Form>
  );
}

/** YYYY-MM-DD shifted by `days` calendar days. */
function shiftLocalDate(date: string, days: number): string {
  return new Date(Date.parse(`${date}T00:00:00Z`) + days * 86_400_000).toISOString().slice(0, 10);
}
