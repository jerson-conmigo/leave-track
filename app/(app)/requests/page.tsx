import type { Metadata } from "next";
import { NoApproverNotice } from "@/components/leave/no-approver-notice";
import { CalendarPlus } from "lucide-react";
import Link from "next/link";
import { PageSize } from "@/components/filters/page-size";
import { PageHeader } from "@/components/layout/page-header";
import { RequestFilters } from "@/components/leave/request-filters";
import { RequestList } from "@/components/leave/request-list";
import {
  listHref,
  ListPager,
  RangeErrorNotice,
  StaleCursorNotice,
} from "@/components/filters/list-pager";
import { Button } from "@/components/ui/button";
import { requireSession } from "@/lib/auth/session";
import { repository } from "@/lib/data/repositories";
import { perParam, resolveCursor } from "@/lib/pagination/page";
import { parseMyRequestParams } from "@/lib/validation/list-filters";
import { cancelLeaveRequestAction } from "./actions";

export const metadata: Metadata = { title: "My requests" };

export default async function MyRequestsPage({ searchParams }: PageProps<"/requests">) {
  const session = await requireSession();
  // TASK-045 (AC6): nobody can approve this person's requests → explain instead of the page.
  if (!(await repository.canBeApproved(session.userId))) {
    return <NoApproverNotice title="My requests" />;
  }
  // TASK-050: structured filters and a keyset cursor from the URL; always the session's own rows.
  const { filter, rangeError, cursor, pageSize } = parseMyRequestParams(await searchParams);
  const { after, stale } = resolveCursor(cursor, "mine", filter);
  const [page, overdrawn, types] = await Promise.all([
    rangeError
      ? { items: [], nextCursor: null }
      : repository.listMyRequestsPage(session.userId, filter, { limit: pageSize, after }),
    repository.listOverdrawnRequestIds(session.userId), // TASK-036: own rows only
    repository.listLeaveTypes(),
  ]);
  const filtered = Object.keys(filter).length > 0;
  const params = {
    status: filter.status,
    type: filter.leaveTypeId,
    from: filter.from,
    to: filter.to,
    per: perParam(pageSize),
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
        <RequestFilters types={types} value={filter} keep={{ per: params.per }} />
        {stale ? <StaleCursorNotice /> : null}
        {rangeError ? (
          <RangeErrorNotice />
        ) : (
          <>
            <RequestList
              requests={page.items}
              onCancel={cancelLeaveRequestAction}
              overdrawnIds={new Set(overdrawn)}
              {...(after
                ? {
                    emptyTitle: "No older requests",
                    emptyDescription: "Go back to the newest page.",
                    emptyAction: null,
                  }
                : filtered
                  ? {
                      emptyTitle: "No matches for these filters",
                      emptyDescription: "Change or clear the filters to see more requests.",
                      emptyAction: null,
                    }
                  : {})}
            />
            {page.items.length > 0 || after ? (
              <>
                <ListPager
                  label="My requests pages"
                  newestHref={after ? listHref("/requests", params) : null}
                  olderHref={
                    page.nextCursor
                      ? listHref("/requests", { ...params, cursor: page.nextCursor })
                      : null
                  }
                />
                <PageSize
                  action="/requests"
                  label="My requests page size"
                  id="mine-per"
                  value={pageSize}
                  keep={{ ...params, per: undefined }}
                />
              </>
            ) : null}
          </>
        )}
      </div>
    </>
  );
}
