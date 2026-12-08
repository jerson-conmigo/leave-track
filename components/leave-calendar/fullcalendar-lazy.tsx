"use client";

import dynamic from "next/dynamic";
import { CalendarSkeleton } from "@/components/skeletons/calendar";

/** TASK-083 — FullCalendar is client-only and large: it loads on demand, behind the skeleton. */
export const FullCalendarView = dynamic(
  () => import("@/components/leave-calendar/fullcalendar-view").then((m) => m.FullCalendarView),
  { ssr: false, loading: () => <CalendarSkeleton /> },
);
