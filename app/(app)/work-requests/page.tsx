import type { Metadata } from "next";
import { NoApproverNotice } from "@/components/leave/no-approver-notice";
import { PageHeader } from "@/components/layout/page-header";
import { WorkRequestForm } from "@/components/work-requests/work-request-form";
import { WorkRequestList } from "@/components/work-requests/work-request-list";
import { Card, CardContent } from "@/components/ui/card";
import { requireSession } from "@/lib/auth/session";
import { repository } from "@/lib/data/repositories";

export const metadata: Metadata = { title: "Weekend & holiday work" };

export default async function WorkRequestsPage() {
  const session = await requireSession();
  // TASK-045 (AC6): nobody can approve this person's requests → explain instead of the page.
  if (!(await repository.canBeApproved(session.userId))) {
    return <NoApproverNotice title="Weekend & holiday work" />;
  }
  const [mine, holidays] = await Promise.all([
    repository.listMyWorkRequests(session.userId), // own rows only, scoped in SQL
    repository.listHolidays(),
  ]);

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
        <WorkRequestList requests={mine} mode="mine" />
      </section>
    </>
  );
}
