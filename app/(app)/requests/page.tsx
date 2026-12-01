import type { Metadata } from "next";
import { NoApproverNotice } from "@/components/leave/no-approver-notice";
import { CalendarPlus } from "lucide-react";
import Link from "next/link";
import { PageHeader } from "@/components/layout/page-header";
import { RequestList } from "@/components/leave/request-list";
import { Button } from "@/components/ui/button";
import { requireSession } from "@/lib/auth/session";
import { repository } from "@/lib/data/repositories";
import { cancelLeaveRequestAction } from "./actions";

export const metadata: Metadata = { title: "My requests" };

export default async function MyRequestsPage() {
  const session = await requireSession();
  // TASK-045 (AC6): nobody can approve this person's requests → explain instead of the page.
  if (!(await repository.canBeApproved(session.userId))) {
    return <NoApproverNotice title="My requests" />;
  }
  const [requests, overdrawn] = await Promise.all([
    repository.listMyRequests(session.userId),
    repository.listOverdrawnRequestIds(session.userId), // TASK-036: own rows only
  ]);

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
      <RequestList
        requests={requests}
        onCancel={cancelLeaveRequestAction}
        overdrawnIds={new Set(overdrawn)}
      />
    </>
  );
}
