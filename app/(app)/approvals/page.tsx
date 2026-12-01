import type { Metadata } from "next";
import { ApprovalQueue } from "@/components/approvals/approval-queue";
import { PageHeader } from "@/components/layout/page-header";
import { WorkRequestList } from "@/components/work-requests/work-request-list";
import { requireRole } from "@/lib/auth/session";
import { repository } from "@/lib/data/repositories";
import { decideLeaveRequestAction } from "./actions";

export const metadata: Metadata = { title: "Approvals" };

export default async function ApprovalsPage() {
  const session = await requireRole("manager", "hr_admin");
  // Scoped in SQL (can_decide) to the requests this user may decide — never filtered
  // client-side (BR-02, BR-10; TASK-026).
  const [requests, work] = await Promise.all([
    repository.listTeamRequests(session.userId, { status: "pending" }),
    // TASK-038 Phase B: holiday / rest day work requests, same rule (can_decide in SQL).
    repository.listTeamWorkRequests(session.userId, { status: "pending" }),
  ]);

  return (
    <>
      <PageHeader
        title="Approvals"
        description="Pending leave requests that are waiting for your decision."
      />
      <ApprovalQueue requests={requests} onDecide={decideLeaveRequestAction} />
      <section aria-labelledby="work-approvals" className="mt-8 flex flex-col gap-3">
        <h2 id="work-approvals" className="text-lg font-semibold">
          Weekend &amp; holiday work
        </h2>
        <WorkRequestList requests={work} mode="approve" />
      </section>
    </>
  );
}
