"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import type { DateRange } from "react-day-picker";
import { Calendar } from "@/components/ui/calendar";
import {
  type CalendarHoliday,
  dayButtonLabel,
  dayKind,
  isoToLocalDate,
  localDateToIso,
} from "@/lib/calendar/day-kind";
import { latestEndFor, nextRange } from "@/lib/calendar/range-selection";
import { LAST_USABLE_DATE } from "@/lib/calendar/usable-date";
import { calendarDays, formatDate, formatDateRange } from "@/lib/format";
import { HOLIDAY_KIND_LABEL } from "@/lib/holidays/validation";

/**
 * TASK-071: each day style has a cue that isn't colour (hatching, dot, lines, strike-through),
 * shared with the key under the calendar.
 */
const HATCH =
  "bg-[repeating-linear-gradient(135deg,transparent_0_4px,color-mix(in_srgb,currentColor_30%,transparent)_4px_5px)]";
const DOT =
  "after:absolute after:bottom-1 after:left-1/2 after:size-1 after:-translate-x-1/2 after:rounded-full after:bg-current";
const KEY: readonly (readonly [label: string, swatch: string])[] = [
  ["Start or end", "bg-primary"],
  ["In range", "border-y-2 border-primary bg-primary/15"],
  ["Weekend", HATCH],
  ["Holiday", `relative ${DOT}`],
  ["Unavailable", "line-through opacity-50"],
];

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
  maxDays,
  disabled,
  submitCount,
  onChange,
}: {
  startDate: string;
  endDate: string;
  /** LIVE holidays (date, name, type) — no HR metadata (audit L2). */
  holidays: readonly CalendarHoliday[];
  /** Earliest selectable start (the leave type's backdate window). */
  minDate?: string;
  /** TASK-068: the longest request (calendar days); limits the calendar while choosing the end. */
  maxDays: number;
  disabled?: boolean;
  /** How often the form was submitted: a submit, even a refused one, ends the waiting. */
  submitCount: number;
  onChange: (startDate: string, endDate: string) => void;
}) {
  const listId = useId();
  // TASK-071: render only the months that fit. A second month hidden with CSS would still take
  // keyboard focus. In rem, so large text gets one month too.
  const rootRef = useRef<HTMLDivElement>(null);
  const [monthCount, setMonthCount] = useState(1);
  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => {
      const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
      setMonthCount(entry!.contentRect.width >= 38 * rem ? 2 : 1);
    });
    observer.observe(rootRef.current!);
    return () => observer.disconnect();
  }, []);
  const byDate = useMemo(() => new Map(holidays.map((h) => [h.date, h])), [holidays]);
  const selected: DateRange | undefined = startDate
    ? {
        from: isoToLocalDate(startDate),
        to: endDate && endDate >= startDate ? isoToLocalDate(endDate) : isoToLocalDate(startDate),
      }
    : undefined;
  const validRange = Boolean(startDate && endDate && endDate >= startDate);
  // TASK-068: one click gives start = end, which looks like a finished one-day leave, so remember
  // which start still awaits its end. Typing other dates, Clear or submitting changes the values
  // and ends the wait. A start typed with no end also awaits one.
  const [pending, setPending] = useState<string | null>(null);
  const values = `${startDate}|${endDate}`;
  const [seenValues, setSeenValues] = useState(values);
  if (values !== seenValues) {
    setSeenValues(values);
    if (pending !== null && values !== `${pending}|${pending}`) setPending(null);
  }
  const [seenSubmits, setSeenSubmits] = useState(submitCount);
  if (submitCount !== seenSubmits) {
    setSeenSubmits(submitCount);
    setPending(null);
  }
  const waiting =
    (pending !== null && startDate === pending && endDate === pending) ||
    Boolean(startDate && !endDate);
  const latestEnd = waiting && startDate ? latestEndFor(startDate, maxDays) : null;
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
    <div ref={rootRef} className="-mt-2 flex flex-col gap-2">
      <Calendar
        mode="range"
        numberOfMonths={monthCount}
        selected={selected}
        month={month}
        onMonthChange={setMonth}
        disabled={[
          ...(disabled ? [() => true] : []),
          { after: isoToLocalDate(LAST_USABLE_DATE) }, // TASK-077
          ...(minDate ? [{ before: isoToLocalDate(minDate) }] : []),
          // Only while choosing the end: otherwise a later new start must stay clickable.
          ...(latestEnd ? [{ after: isoToLocalDate(latestEnd) }] : []),
        ]}
        modifiers={{
          weekend: (d: Date) => kindOf(d) === "weekend",
          holiday: (d: Date) => kindOf(d) === "holiday",
        }}
        // Muted, not disabled: still a normal, clickable day button.
        modifiersClassNames={{
          weekend: `text-muted-foreground italic ${HATCH}`,
          holiday:
            "text-muted-foreground italic [&>button]:relative [&>button]:after:absolute [&>button]:after:bottom-1.5 [&>button]:after:left-1/2 [&>button]:after:size-1 [&>button]:after:-translate-x-1/2 [&>button]:after:rounded-full [&>button]:after:bg-current",
          range_middle: "border-y-2 border-primary bg-primary/15",
        }}
        labels={{
          labelDayButton: (date, modifiers) =>
            dayButtonLabel(
              date,
              kindOf(date),
              { today: modifiers.today, selected: modifiers.selected },
              byDate.get(localDateToIso(date)),
            ),
        }}
        // The clicked day decides, by our rules — not the range the library would compute.
        onSelect={(_range, clicked) => {
          const next = nextRange(
            { start: startDate, end: endDate, waiting },
            localDateToIso(clicked),
          );
          setPending(next.waiting ? next.start : null);
          // A clicked day is already on screen: don't jump it into the first month.
          setShownFor(next.start);
          onChange(next.start, next.end);
        }}
        className="rounded-md border"
      />
      <ul aria-label="Calendar key" className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
        {KEY.map(([label, swatch]) => (
          <li key={label} className="flex items-center gap-1.5">
            {/* The strike-through needs a character to strike. */}
            <span
              aria-hidden
              className={`inline-flex size-5 items-center justify-center rounded-sm border text-xs ${swatch}`}
            >
              {label === "Unavailable" ? "8" : null}
            </span>
            {label}
          </li>
        ))}
      </ul>
      <p className="text-sm text-muted-foreground">
        Grey days (weekends and holidays) can be part of your range, but they aren&apos;t counted as
        leave days.
      </p>
      <div className="text-sm" aria-live="polite">
        {waiting ? (
          <>
            <p className="font-medium">
              Start: {formatDate(startDate)}. Choose an end date
              {/* One day can be submitted only when the end is filled in too (a click does). */}
              {endDate === startDate ? ", or submit for one day." : "."}
            </p>
            {latestEnd ? (
              <p className="text-muted-foreground">
                Latest end date: {formatDate(latestEnd)} ({maxDays} {maxDays === 1 ? "day" : "days"}{" "}
                at most). To start later than that, pick an end date first, then click your new
                start.
              </p>
            ) : null}
          </>
        ) : validRange ? (
          <p>
            Selected: {formatDateRange(startDate, endDate)} ({calendarDays(startDate, endDate)}{" "}
            calendar {calendarDays(startDate, endDate) === 1 ? "day" : "days"})
          </p>
        ) : null}
      </div>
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
