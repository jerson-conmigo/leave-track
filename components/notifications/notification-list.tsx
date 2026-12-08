"use client";

import { Bell, Check } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import type { ActionResult } from "@/lib/data/types";
import { formatTimestampDate } from "@/lib/format";
import { notificationHref, notificationText } from "@/lib/notifications/format";
import type { Notification } from "@/lib/notifications/types";
import { cn } from "@/lib/utils";

/** Buttons wrap their label at 200% text on a 320px screen instead of widening the page. */
const WRAP = "h-auto min-h-11 max-w-full whitespace-normal md:min-h-9";

type Props = {
  notifications: Notification[];
  /** All of the user's unread ones, not only those on this page. */
  unread: number;
  /** Server action: mark these (or, with no ids, all) of the user's notifications read. */
  onMarkRead: (ids?: string[]) => Promise<ActionResult>;
};

function openLabel(n: Notification): string {
  if (n.type === "resolution.proposed" || n.type === "resolution.finalized")
    return "Open my balance";
  if (
    n.type === "resolution.accepted" ||
    n.type === "resolution.declined" ||
    (n.type === "resolution.expired" && n.recipientId !== n.payload.employeeId)
  ) {
    return "Open resolutions";
  }
  if (n.type === "resolution.expired") return "Open my balance";
  if (n.type === "request.decided") return "Open my requests";
  return "Open approvals";
}

/**
 * TASK-030 — the inbox. Unread items carry a visible "New" label (text, not only colour or weight);
 * each links to where it's acted on. Mutations are props (server actions), per the frontend rules.
 */
export function NotificationList({ notifications, unread, onMarkRead }: Props) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  const mark = (ids?: string[]) =>
    startTransition(async () => {
      const result = await onMarkRead(ids);
      if (!result.success) toast.error(result.error.message);
    });

  if (notifications.length === 0) {
    return (
      <div className="flex flex-col items-center gap-2 rounded-lg border bg-card px-4 py-12 text-center">
        <Bell aria-hidden className="mx-auto size-8 text-muted-foreground" />
        <p className="font-medium">No notifications yet</p>
        <p className="text-sm text-muted-foreground">
          {"You'll see new requests and decisions here."}
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-muted-foreground" aria-live="polite">
          {unread === 0 ? "All caught up." : `${unread} unread`}
        </p>
        <Button
          variant="outline"
          className={WRAP}
          disabled={unread === 0 || pending}
          onClick={() => mark()}
        >
          <Check aria-hidden />
          Mark all as read
        </Button>
      </div>
      <ul aria-label="Notifications" className="flex flex-col gap-3">
        {notifications.map((n) => {
          const isUnread = n.readAt === null;
          return (
            <li key={n.id}>
              {/* TASK-083: the whole block is the link; opening it marks it read. */}
              <Link
                href={notificationHref(n)}
                onClick={(event) => {
                  if (!isUnread) return;
                  const href = notificationHref(n);
                  const modified = event.metaKey || event.ctrlKey || event.shiftKey || event.altKey;
                  if (!modified) event.preventDefault();
                  startTransition(async () => {
                    const result = await onMarkRead([n.id]);
                    if (!result.success) toast.error(result.error.message);
                    if (!modified) router.push(href);
                  });
                }}
                className={cn(
                  "flex min-h-11 flex-col gap-1 rounded-lg border bg-card p-4 shadow-xs transition-colors outline-none hover:bg-accent/50 focus-visible:ring-[3px] focus-visible:ring-ring/50",
                  isUnread && "border-primary/40",
                )}
              >
                <p className={cn("break-words", isUnread && "font-semibold")}>
                  {isUnread ? (
                    <span className="mr-2 inline-flex rounded-full bg-primary px-2 py-0.5 align-middle text-xs font-medium text-primary-foreground">
                      New
                    </span>
                  ) : null}
                  {notificationText(n)}
                </p>
                <div className="flex flex-wrap items-center gap-x-2 text-xs text-muted-foreground">
                  <span>{formatTimestampDate(n.createdAt)}</span>
                  <span aria-hidden>·</span>
                  <span className="underline underline-offset-4">{openLabel(n)}</span>
                </div>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
