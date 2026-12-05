import type { Metadata } from "next";
import { SortControl } from "@/components/table/table-choice";
import type { TableNav } from "@/components/table/table-nav";
import { TableNotices, TablePagination } from "@/components/table/table-pagination";
import { PageHeader } from "@/components/layout/page-header";
import { PolicyTable } from "@/components/policies/policy-table";
import { requireRole } from "@/lib/auth/session";
import { repository } from "@/lib/data/repositories";
import { parseTableParams, tableParams } from "@/lib/pagination/offset";

export const metadata: Metadata = { title: "Leave policies" };

const SORT_OPTIONS = [
  { id: "employee", label: "Employee" },
  { id: "role", label: "Role" },
  { id: "type", label: "Leave type" },
  { id: "rate", label: "Current rate" },
];

export default async function PoliciesPage({ searchParams }: PageProps<"/policies">) {
  const session = await requireRole("hr_admin");
  const request = parseTableParams(await searchParams, "policies");
  const [result, policies, calendar, users, leaveTypes] = await Promise.all([
    repository.listPoliciesTable(request),
    repository.listPolicies(), // which (user, type) already have one (the Add dialog)
    repository.getPolicyCalendar(), // TASK-039: is this month still open for changes?
    repository.listUsers(),
    repository.listLeaveTypes(),
  ]);
  const nav: TableNav = {
    name: "Leave policies",
    path: "/policies",
    prefix: "",
    params: tableParams(request, "policies", result.anchor),
    sort: request.sort,
    dir: request.dir,
    defaultDir: "asc",
    size: request.size,
    options: SORT_OPTIONS,
  };

  return (
    <>
      <PageHeader
        title="Leave policies"
        description="Monthly accrual per employee and leave type. A new rate applies from the month you choose; months already accrued never change. Unpaid leave has no policy."
      />
      <div className="flex flex-col gap-4">
        <TableNotices nav={nav} request={request} result={result} />
        {result.total > 0 ? <SortControl nav={nav} /> : null}
        <PolicyTable
          policies={result.items}
          existingIds={policies.map((p) => p.id)}
          nav={nav}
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
        {result.total > 0 ? <TablePagination nav={nav} result={result} /> : null}
      </div>
    </>
  );
}
