import type { Metadata } from "next";
import { ApprovalFilters } from "@/components/approvals/approval-filters";
import { ApprovalQueue } from "@/components/approvals/approval-queue";
import { RangeErrorNotice } from "@/components/filters/list-pager";
import { SortControl } from "@/components/table/table-choice";
import type { TableNav } from "@/components/table/table-nav";
import { TableNotices, TablePagination } from "@/components/table/table-pagination";
import { PageHeader } from "@/components/layout/page-header";
import { WorkRequestList } from "@/components/work-requests/work-request-list";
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

export default async function ApprovalsPage({ searchParams }: PageProps<"/approvals">) {
  const session = await requireRole("manager", "hr_admin");
  // Scoped in SQL (can_decide) to the requests this user may decide — never filtered
  // client-side (BR-02, BR-10; TASK-026).
  // TASK-050: filters only narrow the pending queue; the person filter can't widen the scope.
  const raw = await searchParams;
  const { filter, rangeError } = parseQueueParams(raw);
  const request = parseTableParams(raw, "queue");
  // TASK-073: the second list keeps its own page, sorting and anchor (`w…`).
  const wrequest = parseTableParams(raw, "work", "w");
  const [result, people, types, work] = await Promise.all([
    rangeError ? null : repository.listTeamRequestsTable(session.userId, filter, request),
    repository.listDecidablePeople(session.userId),
    repository.listLeaveTypes(),
    // TASK-038 Phase B: holiday / rest day work requests, same rule (can_decide in SQL).
    repository.listTeamWorkRequestsTable(session.userId, wrequest),
  ]);
  const filtered = Object.keys(filter).length > 0;
  const wview = tableParams(wrequest, "work", work.anchor, "w");
  const filters = {
    person: filter.employeeId,
    type: filter.leaveTypeId,
    from: filter.from,
    to: filter.to,
  };
  const view = tableParams(request, "queue", result?.anchor);
  // Paging or sorting one list keeps the other's view.
  const params = {
    ...filters,
    ...view,
    ...wview,
    wpage: work.page > 1 ? String(work.page) : undefined,
  };
  // Filtering keeps the size and sorting, and starts a new anchor on page 1.
  const keep = {
    ...tableParams(request, "queue", undefined),
    ...tableParams(wrequest, "work", undefined, "w"),
  };
  const nav: TableNav = {
    name: "Pending leave requests",
    path: "/approvals",
    prefix: "",
    params,
    sort: request.sort,
    dir: request.dir,
    size: request.size,
    options: SORT_OPTIONS,
  };

  const wnav: TableNav = {
    name: "Work requests to decide",
    path: "/approvals",
    hash: "#work-approvals",
    prefix: "w",
    params: {
      ...filters,
      ...view,
      ...wview,
      page: result && result.page > 1 ? String(result.page) : undefined,
    },
    sort: wrequest.sort,
    dir: wrequest.dir,
    size: wrequest.size,
    options: WORK_SORTS,
  };

  return (
    <>
      <PageHeader
        title="Approvals"
        description="Pending leave requests that are waiting for your decision."
      />
      <div className="flex flex-col gap-4">
        <ApprovalFilters people={people} types={types} value={filter} keep={keep} />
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
      <section aria-labelledby="work-approvals" className="mt-8 flex flex-col gap-3">
        <h2 id="work-approvals" className="text-lg font-semibold">
          Weekend &amp; holiday work
        </h2>
        <TableNotices nav={wnav} request={wrequest} result={work} />
        {work.total > 0 ? <SortControl nav={wnav} /> : null}
        <WorkRequestList requests={work.items} mode="approve" nav={wnav} />
        {work.total > 0 ? <TablePagination nav={wnav} result={work} /> : null}
      </section>
    </>
  );
}
