import type { Metadata } from "next";
import { NoApproverNotice } from "@/components/leave/no-approver-notice";
import { SortControl } from "@/components/table/table-choice";
import type { TableNav } from "@/components/table/table-nav";
import { TableNotices, TablePagination } from "@/components/table/table-pagination";
import { PageHeader } from "@/components/layout/page-header";
import { WorkRequestForm } from "@/components/work-requests/work-request-form";
import { WorkRequestList } from "@/components/work-requests/work-request-list";
import { Card, CardContent } from "@/components/ui/card";
import { requireSession } from "@/lib/auth/session";
import { repository } from "@/lib/data/repositories";
import { parseTableParams, tableParams } from "@/lib/pagination/offset";

export const metadata: Metadata = { title: "Weekend & holiday work" };

const SORT_OPTIONS = [
  { id: "requested", label: "Requested" },
  { id: "worked", label: "Worked" },
  { id: "status", label: "Status" },
];

export default async function WorkRequestsPage({ searchParams }: PageProps<"/work-requests">) {
  const session = await requireSession();
  // TASK-045 (AC6): nobody can approve this person's requests → explain instead of the page.
  if (!(await repository.canBeApproved(session.userId))) {
    return <NoApproverNotice title="Weekend & holiday work" />;
  }
  const request = parseTableParams(await searchParams, "work");
  const [mine, holidays] = await Promise.all([
    repository.listMyWorkRequestsTable(session.userId, request), // own rows only, scoped in SQL
    repository.listHolidays(),
  ]);
  const nav: TableNav = {
    name: "My work requests",
    path: "/work-requests",
    hash: "#my-work-requests",
    prefix: "",
    params: tableParams(request, "work", mine.anchor),
    sort: request.sort,
    dir: request.dir,
    size: request.size,
    options: SORT_OPTIONS,
  };

  return (
    <>
      <PageHeader
        title="Weekend & holiday work"
        description="Worked on a weekend, rest day or holiday? Ask for paid time off (CTO) or cash compensation. This isn't a leave request."
      />
      <Card className="mb-8 py-6">
        <CardContent className="px-4 sm:px-6">
          <WorkRequestForm
            holidays={holidays
              .filter((h) => h.removedAt === null)
              .map((h) => ({ date: h.date, kind: h.kind, name: h.name }))}
          />
        </CardContent>
      </Card>
      <section aria-labelledby="my-work-requests" className="flex flex-col gap-3">
        <h2 id="my-work-requests" className="text-lg font-semibold">
          My work requests
        </h2>
        <TableNotices nav={nav} request={request} result={mine} />
        {mine.total > 0 ? <SortControl nav={nav} /> : null}
        <WorkRequestList requests={mine.items} mode="mine" nav={nav} />
        {mine.total > 0 ? <TablePagination nav={nav} result={mine} /> : null}
      </section>
    </>
  );
}
