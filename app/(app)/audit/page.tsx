import type { Metadata } from "next";
import { Info } from "lucide-react";
import { ALL_EMPLOYEES, AuditFilters } from "@/components/audit/audit-filters";
import { AuditTable } from "@/components/audit/audit-table";
import { ResolutionEventTable } from "@/components/audit/resolution-event-table";
import { PageHeader } from "@/components/layout/page-header";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { requireRole } from "@/lib/auth/session";
import { repository } from "@/lib/data/repositories";
import { AUDIT_LOG_LIMIT, type AuditFilter } from "@/lib/data/types";

export const metadata: Metadata = { title: "Audit report" };

const DATE = /^\d{4}-\d{2}-\d{2}$/;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

export default async function AuditPage({ searchParams }: PageProps<"/audit">) {
  await requireRole("hr_admin");
  const params = await searchParams;
  const employee = one(params.employee);
  const from = one(params.from);
  const to = one(params.to);

  const filter: AuditFilter = {
    employeeId: employee && employee !== ALL_EMPLOYEES ? employee : undefined,
    from: from && DATE.test(from) ? from : undefined,
    to: to && DATE.test(to) ? to : undefined,
  };

  const [users, entries, events] = await Promise.all([
    repository.listUsers(),
    repository.listAudit(filter),
    repository.listResolutionEvents(filter), // TASK-036 (AC2): same filters and cap
  ]);

  return (
    <>
      <PageHeader
        title="Audit report"
        description="Every request, decision and negative-balance resolution — who, what, and when. Records are retained for at least 3 years."
      />
      <div className="flex flex-col gap-6">
        <AuditFilters employees={users.map((u) => ({ id: u.id, name: u.name }))} value={filter} />
        <section aria-label="Results" className="flex flex-col gap-4">
          {entries.length >= AUDIT_LOG_LIMIT ? (
            <Alert role="status">
              <Info aria-hidden />
              <AlertTitle>Showing the latest {AUDIT_LOG_LIMIT} records</AlertTitle>
              <AlertDescription>
                Narrow the employee or date filters to see older records.
              </AlertDescription>
            </Alert>
          ) : null}
          <AuditTable entries={entries} />
        </section>
        <section aria-labelledby="resolution-events-heading" className="flex flex-col gap-4">
          <h2 id="resolution-events-heading" className="text-lg font-semibold">
            Resolution events
          </h2>
          {events.length >= AUDIT_LOG_LIMIT ? (
            <Alert role="status">
              <Info aria-hidden />
              <AlertTitle>Showing the latest {AUDIT_LOG_LIMIT} resolution events</AlertTitle>
              <AlertDescription>
                Narrow the employee or date filters to see older events.
              </AlertDescription>
            </Alert>
          ) : null}
          <ResolutionEventTable events={events} />
        </section>
      </div>
    </>
  );
}
