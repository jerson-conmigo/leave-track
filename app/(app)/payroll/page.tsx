import type { Metadata } from "next";
import { SortControl } from "@/components/table/table-choice";
import type { TableNav } from "@/components/table/table-nav";
import { TableNotices, TablePagination } from "@/components/table/table-pagination";
import { PageHeader } from "@/components/layout/page-header";
import { PayrollTable } from "@/components/payroll/payroll-table";
import { ConflictSection } from "@/components/work-requests/conflict-section";
import { WorkRequestList } from "@/components/work-requests/work-request-list";
import { UrlTabs } from "@/components/ui/url-tabs";
import { parseTab } from "@/lib/tabs";
import { requireRole } from "@/lib/auth/session";
import { repository } from "@/lib/data/repositories";
import { parseTableParams, tableParams } from "@/lib/pagination/offset";
import { getWorkRequestDeps, listOpenConflicts } from "@/lib/work-requests";

export const metadata: Metadata = { title: "Payroll" };

const RECORD_SORTS = [
  { id: "created", label: "Approved" },
  { id: "employee", label: "Employee" },
  { id: "worked", label: "Worked" },
  { id: "status", label: "Status" },
];
const WORK_SORTS = [
  { id: "requested", label: "Requested" },
  { id: "employee", label: "Employee" },
  { id: "worked", label: "Worked" },
  { id: "status", label: "Status" },
];

const TABS = [
  { id: "records", label: "Cash compensation records" },
  { id: "work", label: "All work requests" },
  { id: "conflicts", label: "Conflicts" },
] as const;

export default async function PayrollPage({ searchParams }: PageProps<"/payroll">) {
  const session = await requireRole("hr_admin");
  // TASK-073: two numbered lists, each with its own page, sorting and anchor (`…` and `w…`).
  // TASK-083: one tab at a time (`?tab=`); only the open tab's list is read.
  const raw = await searchParams;
  const tab = parseTab(raw.tab, TABS);
  // TASK-060 review queue — moved here from Weekend & holiday work by TASK-045, which hides
  // that page from people nobody can approve (often the only HR Admin).
  const conflicts = await listOpenConflicts(session, getWorkRequestDeps());
  const tabs = TABS.map((t) =>
    t.id === "conflicts" && conflicts.length > 0
      ? { ...t, label: `Conflicts (${conflicts.length})` }
      : t,
  );

  let panel: React.ReactNode;
  if (tab === "records") {
    const request = parseTableParams(raw, "payroll");
    const records = await repository.listPayrollRecordsTable(request);
    const nav: TableNav = {
      name: "Cash compensation records",
      path: "/payroll",
      prefix: "",
      params: { ...tableParams(request, "payroll", records.anchor) },
      sort: request.sort,
      dir: request.dir,
      size: request.size,
      options: RECORD_SORTS,
    };
    panel = (
      <section aria-labelledby="payroll-records" className="flex flex-col gap-3">
        <h2 id="payroll-records" className="text-lg font-semibold">
          Cash compensation records
        </h2>
        <TableNotices nav={nav} request={request} result={records} />
        {records.total > 0 ? <SortControl nav={nav} /> : null}
        <PayrollTable records={records.items} sessionUserId={session.userId} nav={nav} />
        {records.total > 0 ? <TablePagination nav={nav} result={records} /> : null}
      </section>
    );
  } else if (tab === "work") {
    const wrequest = parseTableParams(raw, "work", "w");
    const all = await repository.listAllWorkRequestsTable(wrequest);
    const wnav: TableNav = {
      name: "All work requests",
      path: "/payroll",
      prefix: "w",
      params: { tab: "work", ...tableParams(wrequest, "work", all.anchor, "w") },
      sort: wrequest.sort,
      dir: wrequest.dir,
      size: wrequest.size,
      options: WORK_SORTS,
    };
    panel = (
      <section aria-labelledby="all-work-requests" className="flex flex-col gap-3">
        <h2 id="all-work-requests" className="text-lg font-semibold">
          All work requests
        </h2>
        <TableNotices nav={wnav} request={wrequest} result={all} />
        {all.total > 0 ? <SortControl nav={wnav} /> : null}
        <WorkRequestList requests={all.items} mode="hr" nav={wnav} />
        {all.total > 0 ? <TablePagination nav={wnav} result={all} /> : null}
      </section>
    );
  } else {
    const users = await repository.listUsers();
    panel = (
      <ConflictSection
        conflicts={conflicts}
        employees={users
          .filter((u) => u.id !== session.userId && u.isActive) // TASK-043: active only
          .map((u) => ({ id: u.id, name: u.name }))
          .sort((a, b) => a.name.localeCompare(b.name))}
      />
    );
  }

  return (
    <>
      <PageHeader
        title="Payroll"
        description="Approved cash compensation for holiday and rest day work. Payroll decides the pay for each day type under the employee's terms; LeaveTrack only records the request and decision."
      />
      <UrlTabs path="/payroll" tabs={tabs} current={tab} label="Payroll sections">
        {panel}
      </UrlTabs>
    </>
  );
}
