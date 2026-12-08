import type { Metadata } from "next";
import { AuditFilters } from "@/components/audit/audit-filters";
import { AuditTable } from "@/components/audit/audit-table";
import { HISTORY_TABS, type HistoryTab } from "@/components/audit/history-tabs";
import { UrlTabs } from "@/components/ui/url-tabs";
import { parseTab } from "@/lib/tabs";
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
const TABS = [
  { id: "events", label: "Event log" },
  { id: "resolutions", label: "Resolution events" },
  { id: "history", label: "Change history" },
] as const;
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
  // TASK-083: one tab at a time (`?tab=`); only the open tab is read. The filters are kept when
  // the tab changes (they apply to the event log and the resolution events).
  const raw = await searchParams;
  const tab = parseTab(raw.tab, TABS);
  const { events: eventQuery, resolutions: resolutionQuery } = parseAuditParams(raw);
  const { filter, rangeError } = eventQuery;
  const filterParams = {
    employee: filter.employeeId,
    type: filter.leaveTypeId,
    action: filter.action,
    from: filter.from,
    to: filter.to,
  };

  let panel: React.ReactNode;
  let filters: React.ReactNode = null;
  if (tab === "history") {
    const sub = parseTab(raw.history, HISTORY_TABS);
    const history = await loadHistory(session, sub, raw);
    const hnav: TableNav = {
      name: HISTORY_TABS.find((t) => t.id === sub)!.label,
      path: "/audit",
      prefix: "h",
      params: { tab: "history", history: sub === "settings" ? undefined : sub, ...history.view },
      sort: history.request.sort,
      dir: history.request.dir,
      size: history.request.size,
      options: HISTORY_SORTS[sub],
    };
    const paging = {
      nav: hnav,
      before: (
        <>
          <TableNotices nav={hnav} request={history.request} result={history.result} />
          {history.result.total > 0 ? <SortControl nav={hnav} /> : null}
        </>
      ),
      after:
        history.result.total > 0 ? <TablePagination nav={hnav} result={history.result} /> : null,
    };
    panel = (
      <UrlTabs
        path="/audit"
        param="history"
        tabs={HISTORY_TABS}
        current={sub}
        keep={{ tab: "history" }}
        label="Change history"
      >
        {history.tab === "users" ? (
          <UserEvents events={history.result.items} title="User changes" className="" {...paging} />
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
      </UrlTabs>
    );
  } else {
    const [users, types] = await Promise.all([repository.listUsers(), repository.listLeaveTypes()]);
    const isEvents = tab === "events";
    const request = parseTableParams(raw, "audit");
    const rrequest = parseTableParams(raw, "res", "r");
    const entries =
      !isEvents || rangeError ? null : await repository.listAuditTable(filter, request);
    const events =
      isEvents || rangeError
        ? null
        : await repository.listResolutionEventsTable(resolutionQuery.filter, rrequest); // TASK-036 (AC2): the same employee and date filters
    filters = (
      <AuditFilters
        employees={users.map((u) => ({ id: u.id, name: u.name }))}
        types={types}
        value={filter}
        keep={
          isEvents
            ? { ...tableParams(request, "audit", undefined) }
            : { tab: "resolutions", ...tableParams(rrequest, "res", undefined, "r") }
        }
      />
    );
    if (rangeError) {
      panel = <RangeErrorNotice />;
    } else if (isEvents && entries) {
      const nav: TableNav = {
        name: "Event log",
        path: "/audit",
        prefix: "",
        params: { ...filterParams, ...tableParams(request, "audit", entries.anchor) },
        sort: request.sort,
        dir: request.dir,
        size: request.size,
        options: EVENT_SORTS,
      };
      panel = (
        <section aria-label="Results" className="flex flex-col gap-4">
          <TableNotices nav={nav} request={request} result={entries} />
          {entries.total > 0 ? <SortControl nav={nav} /> : null}
          <AuditTable entries={entries.items} nav={nav} />
          {entries.total > 0 ? <TablePagination nav={nav} result={entries} /> : null}
        </section>
      );
    } else if (events) {
      const rnav: TableNav = {
        name: "Resolution events",
        path: "/audit",
        prefix: "r",
        params: {
          tab: "resolutions",
          ...filterParams,
          ...tableParams(rrequest, "res", events.anchor, "r"),
        },
        sort: rrequest.sort,
        dir: rrequest.dir,
        size: rrequest.size,
        options: RESOLUTION_SORTS,
      };
      panel = (
        <section aria-labelledby="resolution-events-heading" className="flex flex-col gap-4">
          <h2 id="resolution-events-heading" className="text-lg font-semibold">
            Resolution events
          </h2>
          <TableNotices nav={rnav} request={rrequest} result={events} />
          {events.total > 0 ? <SortControl nav={rnav} /> : null}
          <ResolutionEventTable events={events.items} nav={rnav} />
          {events.total > 0 ? <TablePagination nav={rnav} result={events} /> : null}
        </section>
      );
    }
  }

  return (
    <>
      <PageHeader
        title="Audit report"
        description="Every request, decision, negative-balance resolution, settings change, user change and identity change — who, what, and when. Records are retained for at least 3 years."
      />
      <div className="flex flex-col gap-6">
        {filters}
        <UrlTabs
          path="/audit"
          tabs={TABS}
          current={tab}
          keep={filterParams}
          label="Audit report sections"
        >
          {panel}
        </UrlTabs>
      </div>
    </>
  );
}
