import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { PolicyTable } from "@/components/policies/policy-table";
import { requireRole } from "@/lib/auth/session";
import { repository } from "@/lib/data/repositories";

export const metadata: Metadata = { title: "Leave policies" };

export default async function PoliciesPage() {
  const session = await requireRole("hr_admin");
  const [policies, calendar, users, leaveTypes] = await Promise.all([
    repository.listPolicies(),
    repository.getPolicyCalendar(), // TASK-039: is this month still open for changes?
    repository.listUsers(),
    repository.listLeaveTypes(),
  ]);

  return (
    <>
      <PageHeader
        title="Leave policies"
        description="Monthly accrual per employee and leave type. A new rate applies from the month you choose; months already accrued never change. Unpaid leave has no policy."
      />
      <PolicyTable
        policies={policies}
        calendar={calendar}
        // TASK-039: first policies for existing employees only, never the HR Admin themself;
        // tracked types only (US-08). TASK-043: active people only.
        employees={users
          .filter((u) => u.id !== session.userId && u.isActive)
          .map((u) => ({ id: u.id, name: u.name }))
          .sort((a, b) => a.name.localeCompare(b.name))}
        // TASK-038: CTO never accrues, so it never gets a policy.
        types={leaveTypes
          .filter((t) => t.tracksBalance && t.accrues)
          .map((t) => ({ id: t.id, name: t.name }))}
        sessionUserId={session.userId}
      />
    </>
  );
}
