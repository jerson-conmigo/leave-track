import type { Metadata } from "next";
import { ApprovalFilters } from "@/components/approvals/approval-filters";
import { ApprovalQueue } from "@/components/approvals/approval-queue";
import { RangeErrorNotice } from "@/components/filters/list-pager";
import { SortControl } from "@/components/table/table-choice";
import type { TableNav } from "@/components/table/table-nav";
import { TableNotices, TablePagination } from "@/components/table/table-pagination";
import { PageHeader } from "@/components/layout/page-header";
import { WorkRequestList } from "@/components/work-requests/work-request-list";
import { UrlTabs } from "@/components/ui/url-tabs";
import { parseTab } from "@/lib/tabs";
import { requireRole } from "@/lib/auth/session";
import { repository } from "@/lib/data/repositories";
import { parseTableParams, tableParams } from "@/lib/pagination/offset";
import { parseQueueParams } from "@/lib/validation/list-filters";
import { decideLeaveRequestAction } from "./actions";

export const metadata: Metadata = { title: "Approvals" };

const SORT_OPTIONS = [
  { id: "created", label: "Requested" },
  { id: "employee", label: "Employee" },
  { id: "type", label: "Type" },
  { id: "start", label: "Dates" },
];

const WORK_SORTS = [
  { id: "requested", label: "Requested" },
  { id: "employee", label: "Employee" },
  { id: "worked", label: "Worked" },
  { id: "status", label: "Status" },
];

const TABS = [
  { id: "leave", label: "Leave requests" },
  { id: "work", label: "Weekend & holiday work" },
] as const;

export default async function ApprovalsPage({ searchParams }: PageProps<"/approvals">) {
  const session = await requireRole("manager", "hr_admin");
  // Scoped in SQL (can_decide) to the requests this user may decide — never filtered
  // client-side (BR-02, BR-10; TASK-026).
  // TASK-083: one tab at a time (`?tab=`); only the open tab's list is read. The counts label
  // the tabs (scoped in SQL like the lists).
  const raw = await searchParams;
  const tab = parseTab(raw.tab, TABS);
  const counts = await repository.countPendingApprovals(session.userId);
  const tabs = TABS.map((t) => {
    const n = t.id === "leave" ? counts.leave : counts.work;
    return n > 0 ? { ...t, label: `${t.label} (${n})` } : t;
  });

  let panel: React.ReactNode;
  if (tab === "work") {
    // TASK-073: the work list keeps its own page, sorting and anchor (`w…`).
    const wrequest = parseTableParams(raw, "work", "w");
    // TASK-038 Phase B: holiday / rest day work requests, same rule (can_decide in SQL).
    const work = await repository.listTeamWorkRequestsTable(session.userId, wrequest);
    const wnav: TableNav = {
      name: "Work requests to decide",
      path: "/approvals",
      prefix: "w",
      params: { tab: "work", ...tableParams(wrequest, "work", work.anchor, "w") },
      sort: wrequest.sort,
      dir: wrequest.dir,
      size: wrequest.size,
      options: WORK_SORTS,
    };
    panel = (
      <section aria-labelledby="work-approvals" className="flex flex-col gap-3">
        <h2 id="work-approvals" className="text-lg font-semibold">
          Weekend &amp; holiday work
        </h2>
        <TableNotices nav={wnav} request={wrequest} result={work} />
        {work.total > 0 ? <SortControl nav={wnav} /> : null}
        <WorkRequestList requests={work.items} mode="approve" nav={wnav} />
        {work.total > 0 ? <TablePagination nav={wnav} result={work} /> : null}
      </section>
    );
  } else {
    // TASK-050: filters only narrow the pending queue; the person filter can't widen the scope.
    const { filter, rangeError } = parseQueueParams(raw);
    const request = parseTableParams(raw, "queue");
    const [result, people, types] = await Promise.all([
      rangeError ? null : repository.listTeamRequestsTable(session.userId, filter, request),
      repository.listDecidablePeople(session.userId),
      repository.listLeaveTypes(),
    ]);
    const filtered = Object.keys(filter).length > 0;
    const nav: TableNav = {
      name: "Pending leave requests",
      path: "/approvals",
      prefix: "",
      params: {
        person: filter.employeeId,
        type: filter.leaveTypeId,
        from: filter.from,
        to: filter.to,
        ...tableParams(request, "queue", result?.anchor),
      },
      sort: request.sort,
      dir: request.dir,
      size: request.size,
      options: SORT_OPTIONS,
    };
    panel = (
      <div className="flex flex-col gap-4">
        {/* Filtering keeps the size and sorting, and starts a new anchor on page 1. */}
        <ApprovalFilters
          people={people}
          types={types}
          value={filter}
          keep={tableParams(request, "queue", undefined)}
        />
        {!result ? (
          <RangeErrorNotice />
        ) : (
          <>
            <TableNotices nav={nav} request={request} result={result} />
            {result.total > 0 ? <SortControl nav={nav} /> : null}
            <ApprovalQueue
              requests={result.items}
              onDecide={decideLeaveRequestAction}
              nav={nav}
              {...(filtered
                ? {
                    emptyTitle: "No matches for these filters",
                    emptyDescription: "Change or clear the filters to see more requests.",
                  }
                : {})}
            />
            {result.total > 0 ? <TablePagination nav={nav} result={result} /> : null}
          </>
        )}
      </div>
    );
  }

  return (
    <>
      <PageHeader
        title="Approvals"
        description="Pending leave requests that are waiting for your decision."
      />
      <UrlTabs path="/approvals" tabs={tabs} current={tab} label="Approval sections">
        {panel}
      </UrlTabs>
    </>
  );
}
