import type { Metadata } from "next";
import { FilterForm, FilterText } from "@/components/filters/filter-form";
import { SortControl } from "@/components/table/table-choice";
import type { TableNav } from "@/components/table/table-nav";
import { TableNotices, TablePagination } from "@/components/table/table-pagination";
import { PageHeader } from "@/components/layout/page-header";
import { IdentityQueue } from "@/components/users/identity-queue";
import { UserEvents } from "@/components/users/user-events";
import { UserTable } from "@/components/users/user-table";
import { requireRole } from "@/lib/auth/session";
import { getAuthProvider } from "@/lib/auth/provider";
import { getIdentityChangeDeps, listIdentityQueue } from "@/lib/identity-changes";
import { getPhotoStore } from "@/lib/photos";
import { parseTableParams, tableParams } from "@/lib/pagination/offset";
import { getUserAdminDeps, listUsersForScreen } from "@/lib/users";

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

export default async function UsersPage({ searchParams }: PageProps<"/users">) {
  const session = await requireRole("hr_admin");
  // TASK-073: two numbered lists, each with its own page, sorting and anchor (`…` and `u…`).
  const raw = await searchParams;
  const q = (typeof raw.q === "string" ? raw.q.trim().slice(0, 100) : "") || undefined;
  const request = parseTableParams(raw, "users");
  const urequest = parseTableParams(raw, "userEvents", "u");
  const { users, events, managers } = await listUsersForScreen(
    session,
    { q },
    request,
    urequest,
    getUserAdminDeps(),
  );
  // TASK-045: the identity change queue (AC2) and who has a photo (for avatars).
  const [queue, photos] = await Promise.all([
    listIdentityQueue(session, getIdentityChangeDeps()),
    getPhotoStore().withPhotos(users.items.map((u) => u.id)),
  ]);

  // Paging or sorting one list keeps the other's view.
  const view = tableParams(request, "users", users.anchor);
  const eventView = tableParams(urequest, "userEvents", events.anchor, "u");
  const nav: TableNav = {
    name: "Users",
    path: "/users",
    prefix: "",
    params: { q, ...view, ...eventView, upage: events.page > 1 ? String(events.page) : undefined },
    sort: request.sort,
    dir: request.dir,
    defaultDir: "asc",
    size: request.size,
    options: SORT_OPTIONS,
  };
  const unav: TableNav = {
    name: "User changes",
    path: "/users",
    hash: "#recent-user-changes",
    prefix: "u",
    params: { q, ...view, ...eventView, page: users.page > 1 ? String(users.page) : undefined },
    sort: urequest.sort,
    dir: urequest.dir,
    size: urequest.size,
    options: EVENT_SORT_OPTIONS,
  };

  return (
    <>
      <PageHeader
        title="Users"
        description="Add people, change their role, manager, name or photo, decide name and email change requests, and deactivate people who leave — nobody is ever deleted. Every change is recorded."
      />
      <div className="flex flex-col gap-6">
        <IdentityQueue requests={queue} sessionUserId={session.userId} />
        <section aria-label="Users" className="flex flex-col gap-4">
          <FilterForm
            action="/users"
            label="Search users"
            fields={{ q: q ?? "" }}
            keep={{
              ...tableParams(request, "users", undefined),
              ...tableParams(urequest, "userEvents", undefined, "u"),
            }}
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
      </div>
    </>
  );
}
