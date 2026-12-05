"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import type * as React from "react";
import { DayPicker } from "react-day-picker";
import { cn } from "@/lib/utils";

/**
 * TASK-080: defined once, outside Calendar. Inline, every re-render made a new component type and
 * replaced the icon — a click on it just as a date box lost focus was swallowed.
 */
function Chevron({ orientation }: { orientation?: "left" | "right" | "up" | "down" }) {
  return orientation === "left" ? (
    <ChevronLeft className="size-4" aria-hidden />
  ) : (
    <ChevronRight className="size-4" aria-hidden />
  );
}

/**
 * shadcn/ui Calendar over react-day-picker (TASK-060). Tokens only — no react-day-picker
 * stylesheet — so it follows the light / dark theme. Day cells are 44px tall (WCAG 2.5.5 / the
 * project's tap-target rule); the seven columns share the width, so it fits a 320px screen.
 */
export function Calendar({
  className,
  classNames,
  showOutsideDays = false,
  ...props
}: React.ComponentProps<typeof DayPicker>) {
  return (
    <DayPicker
      showOutsideDays={showOutsideDays}
      className={cn("w-full p-2", className)}
      classNames={{
        months: "relative flex w-full gap-4",
        month: "flex w-full min-w-0 flex-col gap-3",
        nav: "absolute inset-x-0 top-0 flex items-center justify-between",
        button_previous:
          "inline-flex size-11 items-center justify-center rounded-md hover:bg-accent focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none disabled:opacity-50",
        button_next:
          "inline-flex size-11 items-center justify-center rounded-md hover:bg-accent focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none disabled:opacity-50",
        month_caption: "flex h-11 items-center justify-center px-12",
        caption_label: "text-sm font-medium",
        month_grid: "w-full border-collapse",
        weekdays: "flex",
        weekday: "flex-1 text-center text-xs font-normal text-muted-foreground",
        week: "mt-1 flex w-full",
        day: "relative flex-1 p-0 text-center text-sm",
        day_button:
          "inline-flex h-11 w-full items-center justify-center rounded-md hover:bg-accent focus-visible:relative focus-visible:z-10 focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none [fieldset:disabled_&]:cursor-not-allowed [fieldset:disabled_td:not([data-disabled])_&]:opacity-50",
        range_start:
          // TASK-068: keep the selected fill under the pointer (day_button's hover would pale it).
          "rounded-l-md bg-primary/15 [&>button]:bg-primary [&>button]:text-primary-foreground [&>button]:hover:bg-primary",
        range_end:
          "rounded-r-md bg-primary/15 [&>button]:bg-primary [&>button]:text-primary-foreground [&>button]:hover:bg-primary",
        range_middle: "bg-primary/15",
        selected: "",
        today: "font-semibold underline underline-offset-4",
        outside: "text-muted-foreground",
        disabled: "opacity-50 [&>button]:cursor-not-allowed [&>button]:line-through",
        hidden: "invisible",
        ...classNames,
      }}
      components={{ Chevron }}
      {...props}
    />
  );
}
