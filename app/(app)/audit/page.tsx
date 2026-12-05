import type { Metadata } from "next";
import { AuditFilters } from "@/components/audit/audit-filters";
import { AuditTable } from "@/components/audit/audit-table";
import { ResolutionEventTable } from "@/components/audit/resolution-event-table";
import { SortControl } from "@/components/table/table-choice";
import type { TableNav } from "@/components/table/table-nav";
import { TableNotices, TablePagination } from "@/components/table/table-pagination";
import { PageHeader } from "@/components/layout/page-header";
import { RangeErrorNotice } from "@/components/filters/list-pager";
import { SettingHistory } from "@/components/settings/setting-history";
import { IdentityEvents } from "@/components/users/identity-events";
import { UserEvents } from "@/components/users/user-events";
import { requireRole } from "@/lib/auth/session";
import { repository } from "@/lib/data/repositories";
import { parseTableParams, tableParams } from "@/lib/pagination/offset";
import { parseAuditParams } from "@/lib/validation/list-filters";
import { getHrSettings, getSettingsDeps } from "@/lib/settings";
import { getIdentityChangeDeps, listIdentityEvents } from "@/lib/identity-changes";
import { getUserAdminDeps, listUsersForAdmin } from "@/lib/users";

export const metadata: Metadata = { title: "Audit report" };

const EVENT_SORTS = [
  { id: "when", label: "When" },
  { id: "action", label: "Action" },
  { id: "employee", label: "Employee" },
  { id: "type", label: "Request type" },
  { id: "by", label: "By" },
];
const RESOLUTION_SORTS = [
  { id: "when", label: "When" },
  { id: "action", label: "Action" },
  { id: "employee", label: "Employee" },
  { id: "by", label: "By" },
];

export default async function AuditPage({ searchParams }: PageProps<"/audit">) {
  const session = await requireRole("hr_admin");
  // TASK-072: two numbered lists sharing employee / type / date filters; each keeps its own page,
  // sorting and anchor (`page`… and `rpage`…).
  const raw = await searchParams;
  const { events: eventQuery, resolutions: resolutionQuery } = parseAuditParams(raw);
  const { filter, rangeError } = eventQuery;
  const request = parseTableParams(raw, "audit");
  const rrequest = parseTableParams(raw, "res", "r");

  const [users, types, entries, events, settings, admin, identity] = await Promise.all([
    repository.listUsers(),
    repository.listLeaveTypes(),
    rangeError ? null : repository.listAuditTable(filter, request),
    rangeError ? null : repository.listResolutionEventsTable(resolutionQuery.filter, rrequest), // TASK-036 (AC2): the same employee and date filters
    getHrSettings(session, getSettingsDeps()), // TASK-040 (AC2): the settings history
    listUsersForAdmin(session, getUserAdminDeps()), // TASK-043 (AC4): user changes
    listIdentityEvents(session, getIdentityChangeDeps()), // TASK-045 (AC7)
  ]);

  const filterParams = {
    employee: filter.employeeId,
    type: filter.leaveTypeId,
    action: filter.action,
    from: filter.from,
    to: filter.to,
  };
  // Paging or sorting one list keeps the other's view.
  const eventView = tableParams(request, "audit", entries?.anchor);
  const resView = tableParams(rrequest, "res", events?.anchor, "r");
  const nav: TableNav = {
    name: "Event log",
    path: "/audit",
    prefix: "",
    params: {
      ...filterParams,
      ...eventView,
      ...resView,
      rpage: events && events.page > 1 ? String(events.page) : undefined,
    },
    sort: request.sort,
    dir: request.dir,
    size: request.size,
    options: EVENT_SORTS,
  };
  const rnav: TableNav = {
    name: "Resolution events",
    path: "/audit",
    hash: "#resolution-events-heading",
    prefix: "r",
    params: {
      ...filterParams,
      ...eventView,
      ...resView,
      page: entries && entries.page > 1 ? String(entries.page) : undefined,
    },
    sort: rrequest.sort,
    dir: rrequest.dir,
    size: rrequest.size,
    options: RESOLUTION_SORTS,
  };

  return (
    <>
      <PageHeader
        title="Audit report"
        description="Every request, decision, negative-balance resolution, settings change, user change and identity change — who, what, and when. Records are retained for at least 3 years."
      />
      <div className="flex flex-col gap-6">
        <AuditFilters
          employees={users.map((u) => ({ id: u.id, name: u.name }))}
          types={types}
          value={filter}
          keep={{
            ...tableParams(request, "audit", undefined),
            ...tableParams(rrequest, "res", undefined, "r"),
          }}
        />
        {!entries || !events ? (
          <RangeErrorNotice />
        ) : (
          <>
            <section aria-label="Results" className="flex flex-col gap-4">
              <TableNotices nav={nav} request={request} result={entries} />
              {entries.total > 0 ? <SortControl nav={nav} /> : null}
              <AuditTable entries={entries.items} nav={nav} />
              {entries.total > 0 ? <TablePagination nav={nav} result={entries} /> : null}
            </section>
            <section aria-labelledby="resolution-events-heading" className="flex flex-col gap-4">
              <h2 id="resolution-events-heading" className="text-lg font-semibold">
                Resolution events
              </h2>
              <TableNotices nav={rnav} request={rrequest} result={events} />
              {events.total > 0 ? <SortControl nav={rnav} /> : null}
              <ResolutionEventTable events={events.items} nav={rnav} />
              {events.total > 0 ? <TablePagination nav={rnav} result={events} /> : null}
            </section>
          </>
        )}
        <SettingHistory changes={settings.changes} title="Settings changes" className="" />
        <UserEvents events={admin.events} title="User changes" className="" />
        <IdentityEvents events={identity} />
      </div>
    </>
  );
}
