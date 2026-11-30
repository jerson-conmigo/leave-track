import type { Metadata } from "next";
import { HolidayTable } from "@/components/holidays/holiday-table";
import { PageHeader } from "@/components/layout/page-header";
import { requireRole } from "@/lib/auth/session";
import { todayUtc } from "@/lib/data/dates";
import { repository } from "@/lib/data/repositories";

export const metadata: Metadata = { title: "Holidays" };

export default async function HolidaysPage() {
  await requireRole("hr_admin");
  const holidays = await repository.listHolidays();

  return (
    <>
      <PageHeader
        title="Holidays"
        description="Leave is counted in working days: Monday to Friday, minus these holidays. Enter the year's national holidays from the official proclamation, plus company holidays. Changes apply to requests submitted from now on."
      />
      <HolidayTable holidays={holidays} today={todayUtc()} />
    </>
  );
}
