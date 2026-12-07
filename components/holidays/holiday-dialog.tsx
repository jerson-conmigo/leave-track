"use client";

import { CircleAlert, Loader2 } from "lucide-react";
import { useId, useState } from "react";
import { toast } from "sonner";
import { addHolidayAction } from "@/app/(app)/holidays/actions";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { DateField } from "@/components/ui/date-field";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { HOLIDAY_KINDS, type HolidayKind } from "@/lib/data/types";
import { AddHolidaySchema, HOLIDAY_KIND_LABEL } from "@/lib/holidays/validation";

/**
 * TASK-038 — add a holiday. UX only: the server re-validates and the database refuses a second
 * live holiday on the same date. It affects requests submitted from now on only.
 */
export function HolidayDialog({
  open,
  onOpenChange,
  returnFocusTo,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  returnFocusTo?: HTMLElement | null;
}) {
  const ids = { date: useId(), name: useId(), kind: useId() };
  const [date, setDate] = useState("");
  const [name, setName] = useState("");
  const [kind, setKind] = useState<HolidayKind | "">("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  function handleOpenChange(next: boolean) {
    if (pending) return;
    if (!next) setError(null);
    onOpenChange(next);
  }

  async function confirm() {
    const parsed = AddHolidaySchema.safeParse({ date, name, kind });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Check the holiday.");
      return;
    }
    setPending(true);
    setError(null);
    const result = await addHolidayAction(parsed.data);
    setPending(false);
    if (!result.success) {
      setError(result.error.message);
      return;
    }
    toast.success("Holiday added");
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
          <DialogTitle>Add a holiday</DialogTitle>
          <DialogDescription>
            Use the official proclamation for national holidays. Leave requests submitted from now
            on won&apos;t count this day; requests already submitted keep their day counts.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4">
          <div className="grid gap-2">
            <Label htmlFor={ids.date}>Date</Label>
            <DateField
              id={ids.date}
              value={date}
              disabled={pending}
              onChange={(e) => setDate(e.target.value)}
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor={ids.name}>Name</Label>
            <Input
              id={ids.name}
              value={name}
              disabled={pending}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor={ids.kind}>Kind</Label>
            <Select
              value={kind}
              onValueChange={(v) => setKind(v as HolidayKind)}
              disabled={pending}
            >
              <SelectTrigger id={ids.kind} className="w-full">
                <SelectValue placeholder="Choose the kind" />
              </SelectTrigger>
              <SelectContent>
                {HOLIDAY_KINDS.map((k) => (
                  <SelectItem key={k} value={k}>
                    {HOLIDAY_KIND_LABEL[k]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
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
            Add holiday
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
