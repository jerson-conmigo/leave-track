import type { Metadata } from "next";
import { ApprovalFilters } from "@/components/approvals/approval-filters";
import { ApprovalQueue } from "@/components/approvals/approval-queue";
import {
  listHref,
  ListPager,
  RangeErrorNotice,
  StaleCursorNotice,
} from "@/components/filters/list-pager";
import { PageSize } from "@/components/filters/page-size";
import { PageHeader } from "@/components/layout/page-header";
import { WorkRequestList } from "@/components/work-requests/work-request-list";
import { requireRole } from "@/lib/auth/session";
import { repository } from "@/lib/data/repositories";
import { perParam, resolveCursor } from "@/lib/pagination/page";
import { parseQueueParams } from "@/lib/validation/list-filters";
import { decideLeaveRequestAction } from "./actions";

export const metadata: Metadata = { title: "Approvals" };

export default async function ApprovalsPage({ searchParams }: PageProps<"/approvals">) {
  const session = await requireRole("manager", "hr_admin");
  // Scoped in SQL (can_decide) to the requests this user may decide — never filtered
  // client-side (BR-02, BR-10; TASK-026).
  // TASK-050: filters only narrow the pending queue; the person filter can't widen the scope.
  const { filter, rangeError, cursor, pageSize } = parseQueueParams(await searchParams);
  const { after, stale } = resolveCursor(cursor, "queue", filter);
  const [page, people, types, work] = await Promise.all([
    rangeError
      ? { items: [], nextCursor: null }
      : repository.listTeamRequestsPage(session.userId, filter, { limit: pageSize, after }),
    repository.listDecidablePeople(session.userId),
    repository.listLeaveTypes(),
    // TASK-038 Phase B: holiday / rest day work requests, same rule (can_decide in SQL).
    repository.listTeamWorkRequests(session.userId, { status: "pending" }),
  ]);
  const filtered = Object.keys(filter).length > 0;
  const params = {
    person: filter.employeeId,
    type: filter.leaveTypeId,
    from: filter.from,
    to: filter.to,
    per: perParam(pageSize),
  };

  return (
    <>
      <PageHeader
        title="Approvals"
        description="Pending leave requests that are waiting for your decision."
      />
      <div className="flex flex-col gap-4">
        <ApprovalFilters people={people} types={types} value={filter} keep={{ per: params.per }} />
        {stale ? <StaleCursorNotice /> : null}
        {rangeError ? (
          <RangeErrorNotice />
        ) : (
          <>
            <ApprovalQueue
              requests={page.items}
              onDecide={decideLeaveRequestAction}
              {...(after
                ? {
                    emptyTitle: "No older requests",
                    emptyDescription: "Go back to the newest page.",
                  }
                : filtered
                  ? {
                      emptyTitle: "No matches for these filters",
                      emptyDescription: "Change or clear the filters to see more requests.",
                    }
                  : {})}
            />
            {page.items.length > 0 || after ? (
              <>
                <ListPager
                  label="Pending leave request pages"
                  newestHref={after ? listHref("/approvals", params) : null}
                  olderHref={
                    page.nextCursor
                      ? listHref("/approvals", { ...params, cursor: page.nextCursor })
                      : null
                  }
                />
                <PageSize
                  action="/approvals"
                  label="Pending leave requests page size"
                  id="queue-per"
                  value={pageSize}
                  keep={{ ...params, per: undefined }}
                />
              </>
            ) : null}
          </>
        )}
      </div>
      <section aria-labelledby="work-approvals" className="mt-8 flex flex-col gap-3">
        <h2 id="work-approvals" className="text-lg font-semibold">
          Weekend &amp; holiday work
        </h2>
        <WorkRequestList requests={work} mode="approve" />
      </section>
    </>
  );
}
