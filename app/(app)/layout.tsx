import { AppShell } from "@/components/layout/app-shell";
import { IdleSessionGuard } from "@/components/session/idle-session-guard";
import { canAccess } from "@/lib/auth/roles";
import { getSessionTiming, requireSession } from "@/lib/auth/session";
import { repository } from "@/lib/data/repositories";
import { getPhotoStore } from "@/lib/photos";
import { parseTheme, THEME_COOKIE } from "@/lib/theme";
import { cookies } from "next/headers";

export default async function AuthenticatedLayout({ children }: { children: React.ReactNode }) {
  const session = await requireSession();
  // TASK-025: the idle warning gets its timing from the server (never a client constant).
  const timing = await getSessionTiming();
  // TASK-030: the header bell's unread count (one indexed query, scoped to this user in SQL).
  const unread = await repository.countUnreadNotifications(session.userId);
  // TASK-045: Phase D (nobody can approve you → no leave pages) and the avatar's photo.
  const [canRequest, photos] = await Promise.all([
    repository.canBeApproved(session.userId),
    getPhotoStore().withPhotos([session.userId]),
  ]);
  // TASK-083: the header's quick actions. Both are scoped to this user in SQL, and are read only
  // when they will be shown (the approvals badge for deciders; the balance for requesters).
  const [approvals, balances] = await Promise.all([
    canAccess("/approvals", session.role)
      ? repository.countPendingApprovals(session.userId)
      : { leave: 0, work: 0 },
    canRequest ? repository.getBalances(session.userId) : [],
  ]);
  const tracked = balances.find((b) => b.available !== null);

  return (
    <AppShell
      session={session}
      unreadNotifications={unread}
      canRequest={canRequest}
      photoVersion={photos.get(session.userId) ?? null}
      pendingApprovals={approvals.leave + approvals.work}
      balance={tracked ? { name: tracked.leaveType.name, days: tracked.available! } : null}
      theme={parseTheme((await cookies()).get(THEME_COOKIE)?.value)}
    >
      {children}
      {timing ? (
        <IdleSessionGuard
          idleTimeoutSeconds={timing.idleTimeoutSeconds}
          warningSeconds={timing.warningSeconds}
          heartbeatIntervalSeconds={timing.heartbeatIntervalSeconds}
          absoluteExpiresAt={timing.absoluteExpiresAt}
        />
      ) : null}
    </AppShell>
  );
}
