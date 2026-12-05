import type { Metadata } from "next";
import { NoApproverNotice } from "@/components/leave/no-approver-notice";
import { CalendarPlus } from "lucide-react";
import Link from "next/link";
import { SortControl } from "@/components/table/table-choice";
import type { TableNav } from "@/components/table/table-nav";
import { TableNotices, TablePagination } from "@/components/table/table-pagination";
import { PageHeader } from "@/components/layout/page-header";
import { RequestFilters } from "@/components/leave/request-filters";
import { RequestList } from "@/components/leave/request-list";
import { RangeErrorNotice } from "@/components/filters/list-pager";
import { Button } from "@/components/ui/button";
import { requireSession } from "@/lib/auth/session";
import { repository } from "@/lib/data/repositories";
import { parseTableParams, tableParams } from "@/lib/pagination/offset";
import { parseMyRequestParams } from "@/lib/validation/list-filters";
import { cancelLeaveRequestAction } from "./actions";

export const metadata: Metadata = { title: "My requests" };

const SORT_OPTIONS = [
  { id: "created", label: "Requested" },
  { id: "type", label: "Type" },
  { id: "start", label: "Dates" },
  { id: "days", label: "Days" },
  { id: "status", label: "Status" },
];

export default async function MyRequestsPage({ searchParams }: PageProps<"/requests">) {
  const session = await requireSession();
  // TASK-045 (AC6): nobody can approve this person's requests → explain instead of the page.
  if (!(await repository.canBeApproved(session.userId))) {
    return <NoApproverNotice title="My requests" />;
  }
  // TASK-050: structured filters and a keyset cursor from the URL; always the session's own rows.
  const raw = await searchParams;
  const { filter, rangeError } = parseMyRequestParams(raw);
  const request = parseTableParams(raw, "mine");
  const [result, overdrawn, types] = await Promise.all([
    rangeError ? null : repository.listMyRequestsTable(session.userId, filter, request),
    repository.listOverdrawnRequestIds(session.userId), // TASK-036: own rows only
    repository.listLeaveTypes(),
  ]);
  const filtered = Object.keys(filter).length > 0;
  const params = {
    status: filter.status,
    type: filter.leaveTypeId,
    from: filter.from,
    to: filter.to,
    ...tableParams(request, "mine", result?.anchor),
  };
  // Filtering keeps the size and sorting, and starts a new anchor on page 1.
  const keep = tableParams(request, "mine", undefined);
  const nav: TableNav = {
    name: "My requests",
    path: "/requests",
    prefix: "",
    params,
    sort: request.sort,
    dir: request.dir,
    size: request.size,
    options: SORT_OPTIONS,
  };

  return (
    <>
      <PageHeader
        title="My requests"
        description="Every leave request you've made and where it stands."
        action={
          <Button asChild className="w-full sm:w-auto">
            <Link href="/requests/new">
              <CalendarPlus aria-hidden />
              New request
            </Link>
          </Button>
        }
      />
      <div className="flex flex-col gap-4">
        <RequestFilters types={types} value={filter} keep={keep} />
        {!result ? (
          <RangeErrorNotice />
        ) : (
          <>
            <TableNotices nav={nav} request={request} result={result} />
            {result.total > 0 ? <SortControl nav={nav} /> : null}
            <RequestList
              requests={result.items}
              onCancel={cancelLeaveRequestAction}
              overdrawnIds={new Set(overdrawn)}
              nav={nav}
              {...(filtered
                ? {
                    emptyTitle: "No matches for these filters",
                    emptyDescription: "Change or clear the filters to see more requests.",
                    emptyAction: null,
                  }
                : {})}
            />
            {result.total > 0 ? <TablePagination nav={nav} result={result} /> : null}
          </>
        )}
      </div>
    </>
  );
}
