"use client";

import { History, Pencil, Plus, SlidersHorizontal } from "lucide-react";
import { useState } from "react";
import { EmptyState } from "@/components/leave/empty-state";
import { LeaveTypeBadge } from "@/components/leave/leave-type-badge";
import { PolicyDialog } from "@/components/policies/policy-dialog";
import { PolicyHistory } from "@/components/policies/policy-history";
import { Button } from "@/components/ui/button";
import { SortableTable, type Column } from "@/components/table/sortable-table";
import type { TableNav } from "@/components/table/table-nav";
import { ROLE_LABEL } from "@/lib/auth/roles";
import type { LeaveTypeName, PolicyCalendar, PolicyView } from "@/lib/data/types";
import { formatDays, formatMonth } from "@/lib/format";
import { addMonths } from "@/lib/policies/validation";

type Option = { id: string; name: string };

const rateText = (p: PolicyView) =>
  p.accrualPerMonth === null ? "None yet" : `${formatDays(p.accrualPerMonth)} / month`;
const scheduledText = (p: PolicyView) =>
  p.scheduled
    ? `${formatDays(p.scheduled.accrualPerMonth)} / month from ${formatMonth(p.scheduled.effectiveFrom)}`
    : null;

/**
 * TASK-039 — accrual policies per employee and tracked leave type (HR Admin): the rate in effect
 * this month, the next scheduled change, and actions to change a rate, see its history, or add
 * a first policy. An HR Admin never edits their own policy (another HR Admin does).
 */
export function PolicyTable({
  policies,
  calendar,
  employees,
  types,
  sessionUserId,
  existingIds,
  nav,
}: {
  policies: PolicyView[];
  calendar: PolicyCalendar;
  employees: Option[];
  types: (Option & { name: LeaveTypeName })[];
  sessionUserId: string;
  /** Every (user, type) with a policy, whatever page is shown. */
  existingIds: string[];
  nav: TableNav;
}) {
  const [dialog, setDialog] = useState<
    { kind: "change" | "history"; row: PolicyView } | { kind: "add" } | null
  >(null);
  const [trigger, setTrigger] = useState<HTMLElement | null>(null);
  const firstOpenMonth = calendar.currentMonthAccrued
    ? addMonths(calendar.currentPeriod, 1)
    : calendar.currentPeriod;
  const existing = new Set(existingIds);
  const open = (next: NonNullable<typeof dialog>, el: HTMLElement) => {
    setTrigger(el);
    setDialog(next);
  };
  const close = (isOpen: boolean) => {
    if (!isOpen) setDialog(null);
  };

  const actions = (p: PolicyView) =>
    p.userId === sessionUserId ? (
      <p className="text-xs text-muted-foreground">
        Your own policy — another HR Admin changes it.
      </p>
    ) : (
      <div className="flex flex-wrap gap-2">
        <Button
          variant="outline"
          size="sm"
          className="min-h-11 md:min-h-8"
          aria-label={`Change rate for ${p.userName}, ${p.leaveType}`}
          onClick={(e) => open({ kind: "change", row: p }, e.currentTarget)}
        >
          <Pencil aria-hidden />
          Change rate
        </Button>
        <Button
          variant="ghost"
          size="sm"
          className="min-h-11 md:min-h-8"
          aria-label={`History for ${p.userName}, ${p.leaveType}`}
          onClick={(e) => open({ kind: "history", row: p }, e.currentTarget)}
        >
          <History aria-hidden />
          History
        </Button>
      </div>
    );

  const columns: Column<PolicyView>[] = [
    { id: "employee", header: "Employee", className: "font-medium", cell: (p) => p.userName },
    {
      id: "role",
      header: "Role",
      className: "text-muted-foreground",
      cell: (p) => ROLE_LABEL[p.role],
    },
    { id: "type", header: "Leave type", cell: (p) => <LeaveTypeBadge type={p.leaveType} /> },
    {
      id: "rate",
      header: "Current rate (days a month)",
      className: "text-right tabular-nums",
      cell: rateText,
    },
    {
      id: "next",
      header: "Next change",
      className: "text-sm text-muted-foreground",
      cell: (p) => scheduledText(p) ?? "—",
    },
    { id: "actions", header: <span className="sr-only">Actions</span>, cell: actions },
  ];

  return (
    <>
      <div className="mb-4 flex justify-end">
        <Button
          className="w-full sm:w-auto"
          onClick={(e) => open({ kind: "add" }, e.currentTarget)}
          disabled={employees.length === 0}
        >
          <Plus aria-hidden />
          Add policy
        </Button>
      </div>

      {policies.length === 0 ? (
        <EmptyState
          icon={SlidersHorizontal}
          title="No leave policies yet"
          description="Add a policy to start an employee's monthly accrual."
        />
      ) : (
        <>
          <ul aria-label="Leave policies" className="flex flex-col gap-3 md:hidden">
            {policies.map((p) => (
              <li
                key={p.id}
                className="flex flex-col gap-3 rounded-lg border bg-card p-4 shadow-xs"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate font-medium">{p.userName}</p>
                    <p className="text-xs text-muted-foreground">{ROLE_LABEL[p.role]}</p>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <LeaveTypeBadge type={p.leaveType} />
                    <span className="text-sm tabular-nums">{rateText(p)}</span>
                  </div>
                </div>
                {scheduledText(p) ? (
                  <p className="text-sm text-muted-foreground">Next change: {scheduledText(p)}</p>
                ) : null}
                {actions(p)}
              </li>
            ))}
          </ul>

          <div className="hidden rounded-lg border bg-card shadow-xs md:block">
            <SortableTable label="Leave policies" columns={columns} rows={policies} nav={nav} />
          </div>
        </>
      )}

      {dialog?.kind === "change" ? (
        <PolicyDialog
          key={`change:${dialog.row.id}`}
          open
          onOpenChange={close}
          calendar={calendar}
          row={dialog.row}
          returnFocusTo={trigger}
        />
      ) : null}
      {dialog?.kind === "add" ? (
        <PolicyDialog
          key="add"
          open
          onOpenChange={close}
          calendar={calendar}
          employees={employees}
          types={types}
          existing={existing}
          returnFocusTo={trigger}
        />
      ) : null}
      {dialog?.kind === "history" ? (
        <PolicyHistory
          key={`history:${dialog.row.id}`}
          row={dialog.row}
          open
          onOpenChange={close}
          firstOpenMonth={firstOpenMonth}
          canWithdraw={dialog.row.userId !== sessionUserId}
          returnFocusTo={trigger}
        />
      ) : null}
    </>
  );
}
