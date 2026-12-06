import type { CalendarDay } from "@/lib/leave-calendar/types";

/** "Weekend" / "Holiday: Name" as WORDS, so a muted day is never explained by colour alone. */
export function dayNote(day: Pick<CalendarDay, "kind" | "holiday">): string | null {
  if (day.holiday) return `Holiday: ${day.holiday.name}`;
  if (day.kind === "weekend") return "Weekend";
  return null;
}
