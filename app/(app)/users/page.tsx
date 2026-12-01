import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { IdentityQueue } from "@/components/users/identity-queue";
import { UserEvents } from "@/components/users/user-events";
import { UserTable } from "@/components/users/user-table";
import { requireRole } from "@/lib/auth/session";
import { getAuthProvider } from "@/lib/auth/provider";
import { getIdentityChangeDeps, listIdentityQueue } from "@/lib/identity-changes";
import { getPhotoStore } from "@/lib/photos";
import { getUserAdminDeps, listUsersForAdmin } from "@/lib/users";

export const metadata: Metadata = { title: "Users" };

export default async function UsersPage() {
  const session = await requireRole("hr_admin");
  const { users, events } = await listUsersForAdmin(session, getUserAdminDeps());
  // TASK-045: the identity change queue (AC2) and who has a photo (for avatars).
  const [queue, photos] = await Promise.all([
    listIdentityQueue(session, getIdentityChangeDeps()),
    getPhotoStore().withPhotos(users.map((u) => u.id)),
  ]);

  return (
    <>
      <PageHeader
        title="Users"
        description="Add people, change their role, manager, name or photo, decide name and email change requests, and deactivate people who leave — nobody is ever deleted. Every change is recorded."
      />
      <IdentityQueue requests={queue} sessionUserId={session.userId} />
      <UserTable
        users={users}
        sessionUserId={session.userId}
        realSignIn={getAuthProvider().name !== "mock"}
        photos={Object.fromEntries(photos)}
      />
      <UserEvents events={events} />
    </>
  );
}
