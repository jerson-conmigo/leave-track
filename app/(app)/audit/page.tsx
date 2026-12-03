import type { Metadata } from "next";
import { AuditFilters } from "@/components/audit/audit-filters";
import { AuditTable } from "@/components/audit/audit-table";
import { ResolutionEventTable } from "@/components/audit/resolution-event-table";
import { PageSize } from "@/components/filters/page-size";
import { PageHeader } from "@/components/layout/page-header";
import {
  listHref,
  ListPager,
  RangeErrorNotice,
  StaleCursorNotice,
} from "@/components/filters/list-pager";
import { SettingHistory } from "@/components/settings/setting-history";
import { IdentityEvents } from "@/components/users/identity-events";
import { UserEvents } from "@/components/users/user-events";
import { requireRole } from "@/lib/auth/session";
import { repository } from "@/lib/data/repositories";
import { perParam, resolveCursor } from "@/lib/pagination/page";
import { parseAuditParams } from "@/lib/validation/list-filters";
import { getHrSettings, getSettingsDeps } from "@/lib/settings";
import { getIdentityChangeDeps, listIdentityEvents } from "@/lib/identity-changes";
import { getUserAdminDeps, listUsersForAdmin } from "@/lib/users";

export const metadata: Metadata = { title: "Audit report" };

export default async function AuditPage({ searchParams }: PageProps<"/audit">) {
  const session = await requireRole("hr_admin");
  // TASK-050: two keyset-paged lists sharing employee / type / date filters, each with its own
  // cursor (`cursor`, `rcursor`).
  const { events: eventQuery, resolutions: resolutionQuery } = parseAuditParams(await searchParams);
  const { filter } = eventQuery;
  const { rangeError } = eventQuery;
  const eventCursor = resolveCursor(eventQuery.cursor, "audit", filter);
  const resolutionCursor = resolveCursor(resolutionQuery.cursor, "res", resolutionQuery.filter);
  const nothing = { items: [], nextCursor: null };

  const [users, types, entries, events, settings, admin, identity] = await Promise.all([
    repository.listUsers(),
    repository.listLeaveTypes(),
    rangeError
      ? nothing
      : repository.listAuditPage(filter, { limit: eventQuery.pageSize, after: eventCursor.after }),
    rangeError
      ? nothing
      : repository.listResolutionEventsPage(resolutionQuery.filter, {
          limit: resolutionQuery.pageSize,
          after: resolutionCursor.after,
        }), // TASK-036 (AC2): the same employee and date filters
    getHrSettings(session, getSettingsDeps()), // TASK-040 (AC2): the settings history
    listUsersForAdmin(session, getUserAdminDeps()), // TASK-043 (AC4): user changes
    listIdentityEvents(session, getIdentityChangeDeps()), // TASK-045 (AC7)
  ]);

  // Paging one list keeps the other's position.
  const params = {
    employee: filter.employeeId,
    type: filter.leaveTypeId,
    action: filter.action,
    from: filter.from,
    to: filter.to,
    per: perParam(eventQuery.pageSize),
    rper: perParam(resolutionQuery.pageSize),
  };
  const at = {
    cursor: eventCursor.after ? eventQuery.cursor : undefined,
    rcursor: resolutionCursor.after ? resolutionQuery.cursor : undefined,
  };
  const href = (cursors: typeof at, hash = "") =>
    listHref("/audit", { ...params, ...cursors }, hash);
  const RES = "#resolution-events-heading";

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
          keep={{ per: params.per, rper: params.rper }}
        />
        {eventCursor.stale || resolutionCursor.stale ? <StaleCursorNotice /> : null}
        {rangeError ? (
          <RangeErrorNotice />
        ) : (
          <>
            <section aria-label="Results" className="flex flex-col gap-4">
              <AuditTable entries={entries.items} />
              {entries.items.length > 0 || eventCursor.after ? (
                <>
                  <ListPager
                    label="Event log pages"
                    newestHref={eventCursor.after ? href({ ...at, cursor: undefined }) : null}
                    olderHref={
                      entries.nextCursor ? href({ ...at, cursor: entries.nextCursor }) : null
                    }
                  />
                  <PageSize
                    action="/audit"
                    label="Event log page size"
                    id="audit-per"
                    value={eventQuery.pageSize}
                    keep={{ ...params, per: undefined, rcursor: at.rcursor }}
                  />
                </>
              ) : null}
            </section>
            <section aria-labelledby="resolution-events-heading" className="flex flex-col gap-4">
              <h2 id="resolution-events-heading" className="text-lg font-semibold">
                Resolution events
              </h2>
              <ResolutionEventTable events={events.items} />
              {events.items.length > 0 || resolutionCursor.after ? (
                <>
                  <ListPager
                    label="Resolution event pages"
                    newestHref={
                      resolutionCursor.after ? href({ ...at, rcursor: undefined }, RES) : null
                    }
                    olderHref={
                      events.nextCursor ? href({ ...at, rcursor: events.nextCursor }, RES) : null
                    }
                  />
                  <PageSize
                    action={`/audit${RES}`}
                    label="Resolution events page size"
                    id="audit-rper"
                    name="rper"
                    value={resolutionQuery.pageSize}
                    keep={{ ...params, rper: undefined, cursor: at.cursor }}
                  />
                </>
              ) : null}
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
