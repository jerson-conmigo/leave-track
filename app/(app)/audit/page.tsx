import type { Metadata } from "next";
import { AuditFilters } from "@/components/audit/audit-filters";
import { AuditTable } from "@/components/audit/audit-table";
import {
  HISTORY_TABS,
  type HistoryTab,
  HistoryTabs,
  parseHistoryTab,
} from "@/components/audit/history-tabs";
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
import { getSettingsDeps, listSettingChanges } from "@/lib/settings";
import { getIdentityChangeDeps, listIdentityEventsTable } from "@/lib/identity-changes";
import { getUserAdminDeps, listUserEvents } from "@/lib/users";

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

/** TASK-073: the sortable columns of each change history. */
const HISTORY_SORTS = {
  settings: [
    { id: "when", label: "When" },
    { id: "setting", label: "Setting" },
    { id: "by", label: "By" },
  ],
  users: [
    { id: "when", label: "When" },
    { id: "person", label: "Person" },
    { id: "by", label: "By" },
  ],
  identity: [
    { id: "when", label: "When" },
    { id: "person", label: "Person" },
    { id: "action", label: "Action" },
    { id: "by", label: "By" },
  ],
};
const HISTORY_HASH = "#change-history";

/** Reads only the open tab. All three are HR only (checked again in each service). */
async function loadHistory(
  session: Awaited<ReturnType<typeof requireRole>>,
  tab: HistoryTab,
  raw: Record<string, string | string[] | undefined>,
) {
  if (tab === "users") {
    const request = parseTableParams(raw, "userEvents", "h");
    const result = await listUserEvents(session, request, getUserAdminDeps()); // TASK-043 (AC4)
    return { tab, request, result, view: tableParams(request, "userEvents", result.anchor, "h") };
  }
  if (tab === "identity") {
    const request = parseTableParams(raw, "identityEvents", "h");
    // TASK-045 (AC7)
    const result = await listIdentityEventsTable(session, request, getIdentityChangeDeps());
    const view = tableParams(request, "identityEvents", result.anchor, "h");
    return { tab, request, result, view };
  }
  const request = parseTableParams(raw, "settingChanges", "h");
  const result = await listSettingChanges(session, request, getSettingsDeps()); // TASK-040 (AC2)
  return { tab, request, result, view: tableParams(request, "settingChanges", result.anchor, "h") };
}

export default async function AuditPage({ searchParams }: PageProps<"/audit">) {
  const session = await requireRole("hr_admin");
  // TASK-072: two numbered lists sharing employee / type / date filters; each keeps its own page,
  // sorting and anchor (`page`… and `rpage`…).
  const raw = await searchParams;
  const { events: eventQuery, resolutions: resolutionQuery } = parseAuditParams(raw);
  const { filter, rangeError } = eventQuery;
  const request = parseTableParams(raw, "audit");
  const rrequest = parseTableParams(raw, "res", "r");

  const tab = parseHistoryTab(raw.history);

  const [users, types, entries, events, history] = await Promise.all([
    repository.listUsers(),
    repository.listLeaveTypes(),
    rangeError ? null : repository.listAuditTable(filter, request),
    rangeError ? null : repository.listResolutionEventsTable(resolutionQuery.filter, rrequest), // TASK-036 (AC2): the same employee and date filters
    loadHistory(session, tab, raw),
  ]);

  const filterParams = {
    employee: filter.employeeId,
    type: filter.leaveTypeId,
    action: filter.action,
    from: filter.from,
    to: filter.to,
  };
  // Paging or sorting one list keeps the others' view.
  const historyParam = tab === "settings" ? undefined : tab;
  const historyView = {
    history: historyParam,
    ...history.view,
    hpage: history.result.page > 1 ? String(history.result.page) : undefined,
  };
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
      ...historyView,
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
      ...historyView,
      page: entries && entries.page > 1 ? String(entries.page) : undefined,
    },
    sort: rrequest.sort,
    dir: rrequest.dir,
    size: rrequest.size,
    options: RESOLUTION_SORTS,
  };

  // The history section: its own page, sorting and anchor (`h…`).
  const others = {
    ...filterParams,
    ...eventView,
    ...resView,
    page: entries && entries.page > 1 ? String(entries.page) : undefined,
    rpage: events && events.page > 1 ? String(events.page) : undefined,
  };
  const hnav: TableNav = {
    name: HISTORY_TABS.find((t) => t.id === tab)!.label,
    path: "/audit",
    hash: HISTORY_HASH,
    prefix: "h",
    params: { ...others, history: historyParam, ...history.view },
    sort: history.request.sort,
    dir: history.request.dir,
    size: history.request.size,
    options: HISTORY_SORTS[tab],
  };
  const before = (
    <>
      <TableNotices nav={hnav} request={history.request} result={history.result} />
      {history.result.total > 0 ? <SortControl nav={hnav} /> : null}
    </>
  );
  const after =
    history.result.total > 0 ? <TablePagination nav={hnav} result={history.result} /> : null;
  const paging = { nav: hnav, before, after };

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
            history: historyParam,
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
        <div id="change-history" className="flex flex-col gap-4">
          <HistoryTabs current={tab} params={others} hash={HISTORY_HASH} />
          {history.tab === "users" ? (
            <UserEvents
              events={history.result.items}
              title="User changes"
              className=""
              {...paging}
            />
          ) : history.tab === "identity" ? (
            <IdentityEvents events={history.result.items} {...paging} />
          ) : (
            <SettingHistory
              changes={history.result.items}
              title="Settings changes"
              className=""
              {...paging}
            />
          )}
        </div>
      </div>
    </>
  );
}
