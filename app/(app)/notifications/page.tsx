import type { Metadata } from "next";
import { TableNotices, TablePagination } from "@/components/table/table-pagination";
import type { TableNav } from "@/components/table/table-nav";
import { PageHeader } from "@/components/layout/page-header";
import { NotificationList } from "@/components/notifications/notification-list";
import { requireSession } from "@/lib/auth/session";
import { repository } from "@/lib/data/repositories";
import { parseTableParams, tableParams } from "@/lib/pagination/offset";
import { markNotificationsReadAction } from "./actions";

export const metadata: Metadata = { title: "Notifications" };

/** TASK-030 — the signed-in user's own notifications (scoped to the recipient in SQL). */
export default async function NotificationsPage({ searchParams }: PageProps<"/notifications">) {
  const session = await requireSession();
  const request = parseTableParams(await searchParams, "notifications");
  const [result, unread] = await Promise.all([
    repository.listNotificationsTable(session.userId, request),
    repository.countUnreadNotifications(session.userId),
  ]);
  const nav: TableNav = {
    name: "Notifications",
    path: "/notifications",
    prefix: "",
    params: tableParams(request, "notifications", result.anchor),
    sort: request.sort,
    dir: request.dir,
    size: request.size,
    options: [],
  };
  return (
    <>
      <PageHeader
        title="Notifications"
        description="New leave requests waiting for you, and decisions on your own requests."
      />
      <div className="flex flex-col gap-4">
        <TableNotices nav={nav} request={request} result={result} />
        <NotificationList
          notifications={result.items}
          unread={unread}
          onMarkRead={markNotificationsReadAction}
        />
        {result.total > 0 ? <TablePagination nav={nav} result={result} /> : null}
      </div>
    </>
  );
}
