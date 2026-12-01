import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { UserEvents } from "@/components/users/user-events";
import { UserTable } from "@/components/users/user-table";
import { requireRole } from "@/lib/auth/session";
import { getAuthProvider } from "@/lib/auth/provider";
import { getUserAdminDeps, listUsersForAdmin } from "@/lib/users";

export const metadata: Metadata = { title: "Users" };

export default async function UsersPage() {
  const session = await requireRole("hr_admin");
  const { users, events } = await listUsersForAdmin(session, getUserAdminDeps());

  return (
    <>
      <PageHeader
        title="Users"
        description="Add people, change their role or manager, and deactivate people who leave — nobody is ever deleted. Changes take effect on the person's next action, and every change is recorded."
      />
      <UserTable
        users={users}
        sessionUserId={session.userId}
        realSignIn={getAuthProvider().name !== "mock"}
      />
      <UserEvents events={events} />
    </>
  );
}
