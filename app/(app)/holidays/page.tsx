import type { Metadata } from "next";
import { HolidayTable } from "@/components/holidays/holiday-table";
import { SortControl } from "@/components/table/table-choice";
import type { TableNav } from "@/components/table/table-nav";
import { TableNotices, TablePagination } from "@/components/table/table-pagination";
import { PageHeader } from "@/components/layout/page-header";
import { requireRole } from "@/lib/auth/session";
import { todayUtc } from "@/lib/data/dates";
import { repository } from "@/lib/data/repositories";
import { parseTableParams, tableParams } from "@/lib/pagination/offset";

export const metadata: Metadata = { title: "Holidays" };

const SORT_OPTIONS = [
  { id: "date", label: "Date" },
  { id: "name", label: "Name" },
  { id: "kind", label: "Kind" },
  { id: "added", label: "Added" },
];

export default async function HolidaysPage({ searchParams }: PageProps<"/holidays">) {
  await requireRole("hr_admin");
  const request = parseTableParams(await searchParams, "holidays");
  const result = await repository.listHolidaysTable(request);
  const nav: TableNav = {
    name: "Holidays",
    path: "/holidays",
    prefix: "",
    params: tableParams(request, "holidays", result.anchor),
    sort: request.sort,
    dir: request.dir,
    defaultDir: "asc",
    size: request.size,
    options: SORT_OPTIONS,
  };

  return (
    <>
      <PageHeader
        title="Holidays"
        description="Leave is counted in working days: Monday to Friday, minus these holidays. Enter the year's national holidays from the official proclamation, plus company holidays. Changes apply to requests submitted from now on."
      />
      <div className="flex flex-col gap-4">
        <TableNotices nav={nav} request={request} result={result} />
        {result.total > 0 ? <SortControl nav={nav} /> : null}
        <HolidayTable holidays={result.items} today={todayUtc()} nav={nav} />
        {result.total > 0 ? <TablePagination nav={nav} result={result} /> : null}
      </div>
    </>
  );
}
