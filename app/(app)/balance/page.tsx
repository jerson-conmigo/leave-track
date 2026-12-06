import type { Metadata } from "next";
import { NoApproverNotice } from "@/components/leave/no-approver-notice";
import { Info } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { BalanceCard } from "@/components/leave/balance-card";
import { RecoverySchedule } from "@/components/resolutions/recovery-schedule";
import { ResolutionCard } from "@/components/resolutions/resolution-card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { requireSession } from "@/lib/auth/session";
import { repository } from "@/lib/data/repositories";
import { formatTimeLeft, formatTimestampDate } from "@/lib/format";

export const metadata: Metadata = { title: "Balance" };

export default async function BalancePage() {
  const session = await requireSession();
  // TASK-045 (AC6): nobody can approve this person's requests → explain instead of the page.
  if (!(await repository.canBeApproved(session.userId))) {
    return <NoApproverNotice title="Balance" />;
  }
  const [balances, resolution, schedule] = await Promise.all([
    repository.getBalances(session.userId),
    repository.getMyResolution(session.userId), // TASK-033: own rows only, scoped in SQL
    repository.getMyRecoverySchedule(session.userId), // TASK-036: own rows only, scoped in SQL
  ]);
  // TASK-036: the card shows its own resolution's months; any OTHER resolution still being
  // recovered (closed more than 30 days ago, so no card) keeps its upcoming months visible.
  const cardSchedule = schedule.filter((s) => s.resolutionId === resolution?.id);
  const otherOpen = new Set(
    schedule
      .filter((s) => s.resolutionId !== resolution?.id && s.appliedAt === null)
      .map((s) => s.resolutionId),
  );
  const otherSchedule = schedule.filter((s) => otherOpen.has(s.resolutionId));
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
      {resolution ? (
        <ResolutionCard
          resolution={resolution}
          // Rendered on the server at request time (no hydration drift).
          timeLeft={formatTimeLeft(resolution.respondBy)}
          schedule={cardSchedule}
        />
      ) : null}
      {otherSchedule.length > 0 ? (
        <section className="mb-6 rounded-lg border bg-card p-4 shadow-xs">
          <RecoverySchedule rows={otherSchedule} />
        </section>
      ) : null}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {balances.map((b) => (
          <BalanceCard key={b.leaveType.id} balance={b} />
        ))}
      </div>
      <Alert className="mt-6">
        <Info aria-hidden />
        <AlertDescription>
          Balances update on the 1st of each month. Pending requests are shown separately and are
          only deducted once your manager approves them.
        </AlertDescription>
      </Alert>
    </>
  );
}
