import type { Metadata } from "next";
import { NoApproverNotice } from "@/components/leave/no-approver-notice";
import { PageHeader } from "@/components/layout/page-header";
import { RequestForm } from "@/components/leave/request-form";
import { Card, CardContent } from "@/components/ui/card";
import { requireSession } from "@/lib/auth/session";
import { repository } from "@/lib/data/repositories";
import { getSettingsDeps, readSettings } from "@/lib/settings";
import { submitLeaveRequestAction } from "./actions";

export const metadata: Metadata = { title: "New request" };

export default async function NewRequestPage() {
  const session = await requireSession();
  // TASK-045 (AC6): nobody can approve this person's requests → explain instead of the page.
  if (!(await repository.canBeApproved(session.userId))) {
    return <NoApproverNotice title="New request" />;
  }
  const [leaveTypes, balances, holidays, settings] = await Promise.all([
    repository.listLeaveTypes(),
    repository.getBalances(session.userId),
    repository.listHolidays(), // TASK-038: the form's business-day preview
    readSettings(getSettingsDeps()), // TASK-040: the longest request (HR setting)
  ]);

  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader
        title="Request leave"
        description="Your manager is notified as soon as you submit."
      />
      <Card className="py-6">
        <CardContent className="px-4 sm:px-6">
          <RequestForm
            leaveTypes={leaveTypes}
            balances={balances}
            onSubmit={submitLeaveRequestAction}
            maxRequestDays={settings.max_request_days ?? undefined}
            // TASK-061: live holidays with name and type only — never HR metadata (audit L2).
            holidays={holidays
              .filter((h) => h.removedAt === null)
              .map((h) => ({ date: h.date, name: h.name, kind: h.kind }))}
          />
        </CardContent>
      </Card>
    </div>
  );
}
