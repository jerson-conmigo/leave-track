import type { Metadata } from "next";
import { NoApproverNotice } from "@/components/leave/no-approver-notice";
import { Info } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { BalanceCard } from "@/components/leave/balance-card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { requireSession } from "@/lib/auth/session";
import { repository } from "@/lib/data/repositories";
import { formatTimestampDate } from "@/lib/format";

export const metadata: Metadata = { title: "Balance" };

export default async function BalancePage() {
  const session = await requireSession();
  // TASK-045 (AC6): nobody can approve this person's requests → explain instead of the page.
  if (!(await repository.canBeApproved(session.userId))) {
    return <NoApproverNotice title="Balance" />;
  }
  const balances = await repository.getBalances(session.userId);
  // One accrual run covers every tracked type (US-02 AC1).
  const asOf = balances.find((b) => b.asOf)?.asOf ?? null;

  return (
    <>
      <PageHeader
        title="Your leave balance"
        description={
          asOf
            ? `Monthly leave last added on ${formatTimestampDate(asOf)}. Each leave type is tracked separately.`
            : "No monthly leave added yet. Each leave type is tracked separately."
        }
      />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {balances.map((b) => (
          <BalanceCard key={b.leaveType.id} balance={b} />
        ))}
      </div>
      <Alert className="mt-6">
        <Info aria-hidden />
        <AlertDescription>
          Balances update on the 1st of each month. Pending requests are shown separately and are
          only deducted once your manager approves them. Days beyond what you have available are
          recorded as unpaid leave, so a balance never goes below zero.
        </AlertDescription>
      </Alert>
    </>
  );
}
