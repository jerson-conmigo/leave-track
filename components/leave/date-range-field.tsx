"use client";

import { useId, useMemo, useState } from "react";
import type { DateRange } from "react-day-picker";
import { Calendar } from "@/components/ui/calendar";
import {
  type CalendarHoliday,
  dayButtonLabel,
  dayKind,
  isoToLocalDate,
  localDateToIso,
} from "@/lib/calendar/day-kind";
import { calendarDays, formatDate, formatDateRange } from "@/lib/format";
import { HOLIDAY_KIND_LABEL } from "@/lib/holidays/validation";

/**
 * TASK-060 (TASK-061 AC2/AC3, moved here) — the leave range on a calendar, kept in sync with the
 * Start / End date inputs (which stay for typing and keyboard entry). Weekends and holidays are
 * MUTED but SELECTABLE — never disabled — so a range visibly includes them, while the form's
 * counted total excludes them. Each day's accessible name says when it isn't counted.
 * TASK-061 (AC1): holidays carry their name and type — in the day's accessible name and in a
 * "Holidays in your range" list under the calendar (text, not colour alone).
 */
export function DateRangeField({
  startDate,
  endDate,
  holidays,
  minDate,
  maxDate,
  disabled,
  onChange,
}: {
  startDate: string;
  endDate: string;
  /** LIVE holidays (date, name, type) — no HR metadata (audit L2). */
  holidays: readonly CalendarHoliday[];
  /** Earliest selectable start (the leave type's backdate window). */
  minDate?: string;
  maxDate?: string;
  disabled?: boolean;
  onChange: (startDate: string, endDate: string) => void;
}) {
  const listId = useId();
  const byDate = useMemo(() => new Map(holidays.map((h) => [h.date, h])), [holidays]);
  const selected: DateRange | undefined = startDate
    ? {
        from: isoToLocalDate(startDate),
        to: endDate && endDate >= startDate ? isoToLocalDate(endDate) : isoToLocalDate(startDate),
      }
    : undefined;
  const validRange = Boolean(startDate && endDate && endDate >= startDate);
  // The shown month follows a typed start date (adjusting state while rendering, React's
  // documented alternative to an effect); the arrows still move it freely.
  const [month, setMonth] = useState<Date>(() => selected?.from ?? new Date());
  const [shownFor, setShownFor] = useState(startDate);
  if (startDate !== shownFor) {
    setShownFor(startDate);
    if (startDate) setMonth(isoToLocalDate(startDate));
  }
  const kindOf = (d: Date) => dayKind(localDateToIso(d), byDate);
  const inRange = validRange
    ? holidays
        .filter((h) => h.date >= startDate && h.date <= endDate)
        .sort((a, b) => a.date.localeCompare(b.date))
    : [];

  return (
    <div className="-mt-2 flex flex-col gap-2">
      <Calendar
        mode="range"
        selected={selected}
        month={month}
        onMonthChange={setMonth}
        disabled={[
          ...(disabled ? [() => true] : []),
          ...(minDate ? [{ before: isoToLocalDate(minDate) }] : []),
          ...(maxDate ? [{ after: isoToLocalDate(maxDate) }] : []),
        ]}
        modifiers={{
          notCounted: (d: Date) => kindOf(d) !== "working",
        }}
        // Muted, not disabled: still a normal, clickable day button.
        modifiersClassNames={{ notCounted: "text-muted-foreground italic" }}
        labels={{
          labelDayButton: (date, modifiers) =>
            dayButtonLabel(
              date,
              kindOf(date),
              { today: modifiers.today, selected: modifiers.selected },
              byDate.get(localDateToIso(date)),
            ),
        }}
        onSelect={(range) => {
          if (!range?.from) return;
          const from = localDateToIso(range.from);
          onChange(from, range.to ? localDateToIso(range.to) : from);
        }}
        className="rounded-md border"
      />
      <p className="text-sm text-muted-foreground">
        Grey days (weekends and holidays) can be part of your range, but they aren&apos;t counted as
        leave days.
      </p>
      {validRange ? (
        <p className="text-sm" aria-live="polite">
          Selected: {formatDateRange(startDate, endDate)} ({calendarDays(startDate, endDate)}{" "}
          calendar {calendarDays(startDate, endDate) === 1 ? "day" : "days"})
        </p>
      ) : null}
      {inRange.length > 0 ? (
        <div className="text-sm">
          <p id={listId} className="font-medium">
            Holidays in your range (not counted)
          </p>
          <ul aria-labelledby={listId} className="mt-1 flex flex-col gap-1">
            {inRange.map((h) => (
              <li key={h.date} className="text-muted-foreground">
                <span className="text-foreground">{formatDate(h.date)}</span> — {h.name} (
                {HOLIDAY_KIND_LABEL[h.kind]})
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
