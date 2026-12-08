import type { Metadata } from "next";
import { FilterForm, FilterText } from "@/components/filters/filter-form";
import { SortControl } from "@/components/table/table-choice";
import type { TableNav } from "@/components/table/table-nav";
import { TableNotices, TablePagination } from "@/components/table/table-pagination";
import { PageHeader } from "@/components/layout/page-header";
import { IdentityQueue } from "@/components/users/identity-queue";
import { UserEvents } from "@/components/users/user-events";
import { UserTable } from "@/components/users/user-table";
import { UrlTabs } from "@/components/ui/url-tabs";
import { parseTab } from "@/lib/tabs";
import { requireRole } from "@/lib/auth/session";
import { getAuthProvider } from "@/lib/auth/provider";
import { getIdentityChangeDeps, listIdentityQueue } from "@/lib/identity-changes";
import { getPhotoStore } from "@/lib/photos";
import { parseTableParams, tableParams } from "@/lib/pagination/offset";
import { getUserAdminDeps, listUserEvents, listUsersPage } from "@/lib/users";

export const metadata: Metadata = { title: "Users" };

const SORT_OPTIONS = [
  { id: "status", label: "Status" },
  { id: "name", label: "Name" },
  { id: "role", label: "Role" },
  { id: "manager", label: "Manager" },
];
const EVENT_SORT_OPTIONS = [
  { id: "when", label: "When" },
  { id: "person", label: "Person" },
  { id: "by", label: "By" },
];

const TABS = [
  { id: "users", label: "Users" },
  { id: "identity", label: "Name and email requests" },
  { id: "changes", label: "User changes" },
] as const;

export default async function UsersPage({ searchParams }: PageProps<"/users">) {
  const session = await requireRole("hr_admin");
  // TASK-073: numbered lists, each with its own page, sorting and anchor (`…` and `u…`).
  // TASK-083: one tab at a time (`?tab=`); only the open tab is read.
  const raw = await searchParams;
  const tab = parseTab(raw.tab, TABS);
  // TASK-045: the identity change queue (AC2); not paged, and its count labels the tab.
  const queue = await listIdentityQueue(session, getIdentityChangeDeps());
  const tabs = TABS.map((t) =>
    t.id === "identity" && queue.length > 0 ? { ...t, label: `${t.label} (${queue.length})` } : t,
  );

  let panel: React.ReactNode;
  if (tab === "identity") {
    panel = <IdentityQueue requests={queue} sessionUserId={session.userId} />;
  } else if (tab === "changes") {
    const urequest = parseTableParams(raw, "userEvents", "u");
    const events = await listUserEvents(session, urequest, getUserAdminDeps());
    const unav: TableNav = {
      name: "User changes",
      path: "/users",
      prefix: "u",
      params: { tab: "changes", ...tableParams(urequest, "userEvents", events.anchor, "u") },
      sort: urequest.sort,
      dir: urequest.dir,
      size: urequest.size,
      options: EVENT_SORT_OPTIONS,
    };
    panel = (
      <UserEvents
        events={events.items}
        className=""
        nav={unav}
        before={
          <>
            <TableNotices nav={unav} request={urequest} result={events} />
            {events.total > 0 ? <SortControl nav={unav} /> : null}
          </>
        }
        after={events.total > 0 ? <TablePagination nav={unav} result={events} /> : null}
      />
    );
  } else {
    const q = (typeof raw.q === "string" ? raw.q.trim().slice(0, 100) : "") || undefined;
    const request = parseTableParams(raw, "users");
    const { users, managers } = await listUsersPage(session, { q }, request, getUserAdminDeps());
    // Who has a photo (for avatars).
    const photos = await getPhotoStore().withPhotos(users.items.map((u) => u.id));
    const nav: TableNav = {
      name: "Users",
      path: "/users",
      prefix: "",
      params: { q, ...tableParams(request, "users", users.anchor) },
      sort: request.sort,
      dir: request.dir,
      defaultDir: "asc",
      size: request.size,
      options: SORT_OPTIONS,
    };
    panel = (
      <section aria-label="Users" className="flex flex-col gap-4">
        <FilterForm
          action="/users"
          label="Search users"
          fields={{ q: q ?? "" }}
          keep={tableParams(request, "users", undefined)}
        >
          <FilterText id="q" name="q" label="Name" value={q} />
        </FilterForm>
        <TableNotices nav={nav} request={request} result={users} />
        {users.total > 0 ? <SortControl nav={nav} /> : null}
        <UserTable
          users={users.items}
          managers={managers}
          nav={nav}
          sessionUserId={session.userId}
          realSignIn={getAuthProvider().name !== "mock"}
          photos={Object.fromEntries(photos)}
        />
        {users.total > 0 ? <TablePagination nav={nav} result={users} /> : null}
      </section>
    );
  }

  return (
    <>
      <PageHeader
        title="Users"
        description="Add people, change their role, manager, name or photo, decide name and email change requests, and deactivate people who leave — nobody is ever deleted. Every change is recorded."
      />
      <UrlTabs path="/users" tabs={tabs} current={tab} label="Users sections">
        {panel}
      </UrlTabs>
    </>
  );
}
