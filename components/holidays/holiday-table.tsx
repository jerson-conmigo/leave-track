"use client";

import { CalendarDays, Loader2, Plus } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { removeHolidayAction } from "@/app/(app)/holidays/actions";
import { HolidayDialog } from "@/components/holidays/holiday-dialog";
import { EmptyState } from "@/components/leave/empty-state";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { SortableTable, type Column } from "@/components/table/sortable-table";
import type { TableNav } from "@/components/table/table-nav";
import type { HolidayView } from "@/lib/data/types";
import { formatDate, formatDateTime } from "@/lib/format";
import { HOLIDAY_KIND_LABEL } from "@/lib/holidays/validation";

const addedBy = (h: HolidayView) =>
  h.createdByName ? `Added by ${h.createdByName} on ${formatDateTime(h.createdAt)}` : "Sample";

/**
 * TASK-038 (HR Admin) — the holiday calendar: every holiday with its kind and who added it.
 * A holiday can be removed only before its date (`today` = UTC date, from the server); removed
 * holidays stay listed. Requests keep the day counts stored when they were submitted.
 */
export function HolidayTable({
  holidays,
  today,
  nav,
}: {
  holidays: HolidayView[];
  today: string;
  nav: TableNav;
}) {
  const [adding, setAdding] = useState(false);
  const [trigger, setTrigger] = useState<HTMLElement | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  async function remove(h: HolidayView) {
    setBusy(h.id);
    const result = await removeHolidayAction(h.id);
    setBusy(null);
    if (result.success) toast.success("Holiday removed");
    else toast.error(result.error.message);
  }

  const action = (h: HolidayView) =>
    h.removedAt ? (
      <Badge variant="secondary">Removed</Badge>
    ) : h.date > today ? (
      <Button
        variant="outline"
        size="sm"
        className="min-h-11 md:min-h-8"
        disabled={busy !== null}
        aria-label={`Remove ${h.name}, ${formatDate(h.date)}`}
        onClick={() => remove(h)}
      >
        {busy === h.id ? <Loader2 className="animate-spin" aria-hidden /> : null}
        Remove
      </Button>
    ) : null;

  const columns: Column<HolidayView>[] = [
    { id: "date", header: "Date", className: "font-medium", cell: (h) => formatDate(h.date) },
    { id: "name", header: "Name", cell: (h) => h.name },
    {
      id: "kind",
      header: "Kind",
      className: "text-muted-foreground",
      cell: (h) => HOLIDAY_KIND_LABEL[h.kind],
    },
    { id: "added", header: "Added", className: "text-sm text-muted-foreground", cell: addedBy },
    {
      id: "actions",
      header: <span className="sr-only">Actions</span>,
      className: "text-right",
      cell: action,
    },
  ];

  return (
    <>
      <div className="mb-4 flex justify-end">
        <Button
          className="w-full sm:w-auto"
          onClick={(e) => {
            setTrigger(e.currentTarget);
            setAdding(true);
          }}
        >
          <Plus aria-hidden />
          Add holiday
        </Button>
      </div>

      {holidays.length === 0 ? (
        <EmptyState
          icon={CalendarDays}
          title="No holidays yet"
          description="Add this year's national holidays from the official proclamation, and any company holidays."
        />
      ) : (
        <>
          <ul aria-label="Holidays" className="flex flex-col gap-3 md:hidden">
            {holidays.map((h) => (
              <li
                key={h.id}
                className="flex flex-col gap-2 rounded-lg border bg-card p-4 shadow-xs"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-medium break-words">{h.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {formatDate(h.date)} · {HOLIDAY_KIND_LABEL[h.kind]}
                    </p>
                  </div>
                  {action(h)}
                </div>
                <p className="text-xs text-muted-foreground">{addedBy(h)}</p>
              </li>
            ))}
          </ul>
          <div className="hidden rounded-lg border bg-card shadow-xs md:block">
            <SortableTable label="Holidays" columns={columns} rows={holidays} nav={nav} />
          </div>
        </>
      )}

      {adding ? <HolidayDialog open onOpenChange={setAdding} returnFocusTo={trigger} /> : null}
    </>
  );
}
