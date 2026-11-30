"use client";

import { CalendarDays, Loader2, Plus } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { removeHolidayAction } from "@/app/(app)/holidays/actions";
import { HolidayDialog } from "@/components/holidays/holiday-dialog";
import { EmptyState } from "@/components/leave/empty-state";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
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
export function HolidayTable({ holidays, today }: { holidays: HolidayView[]; today: string }) {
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
            <Table aria-label="Holidays">
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Name</TableHead>
                  <TableHead>Kind</TableHead>
                  <TableHead>Added</TableHead>
                  <TableHead>
                    <span className="sr-only">Actions</span>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {holidays.map((h) => (
                  <TableRow key={h.id}>
                    <TableCell className="font-medium">{formatDate(h.date)}</TableCell>
                    <TableCell>{h.name}</TableCell>
                    <TableCell className="text-muted-foreground">
                      {HOLIDAY_KIND_LABEL[h.kind]}
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">{addedBy(h)}</TableCell>
                    <TableCell className="text-right">{action(h)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </>
      )}

      {adding ? <HolidayDialog open onOpenChange={setAdding} returnFocusTo={trigger} /> : null}
    </>
  );
}
