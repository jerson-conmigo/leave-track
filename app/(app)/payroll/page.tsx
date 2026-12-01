import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { PayrollTable } from "@/components/payroll/payroll-table";
import { ConflictSection } from "@/components/work-requests/conflict-section";
import { WorkRequestList } from "@/components/work-requests/work-request-list";
import { requireRole } from "@/lib/auth/session";
import { repository } from "@/lib/data/repositories";
import { getWorkRequestDeps, listOpenConflicts } from "@/lib/work-requests";

export const metadata: Metadata = { title: "Payroll" };

export default async function PayrollPage() {
  const session = await requireRole("hr_admin");
  const [records, all, conflicts, users] = await Promise.all([
    repository.listPayrollRecords(),
    repository.listAllWorkRequests(),
    // TASK-060 review queue — moved here from Weekend & holiday work by TASK-045, which hides
    // that page from people nobody can approve (often the only HR Admin).
    listOpenConflicts(session, getWorkRequestDeps()),
    repository.listUsers(),
  ]);

  return (
    <>
      <PageHeader
        title="Payroll"
        description="Approved cash compensation for holiday and rest day work. Payroll decides the pay for each day type under the employee's terms; LeaveTrack only records the request and decision."
      />
      <section aria-labelledby="payroll-records" className="mb-8 flex flex-col gap-3">
        <h2 id="payroll-records" className="text-lg font-semibold">
          Cash compensation records
        </h2>
        <PayrollTable records={records} sessionUserId={session.userId} />
      </section>
      <section aria-labelledby="all-work-requests" className="flex flex-col gap-3">
        <h2 id="all-work-requests" className="text-lg font-semibold">
          All work requests
        </h2>
        <WorkRequestList requests={all} mode="hr" />
      </section>
      <ConflictSection
        conflicts={conflicts}
        employees={users
          .filter((u) => u.id !== session.userId && u.isActive) // TASK-043: active only
          .map((u) => ({ id: u.id, name: u.name }))
          .sort((a, b) => a.name.localeCompare(b.name))}
      />
    </>
  );
}
