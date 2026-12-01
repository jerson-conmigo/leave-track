import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { PasswordForm } from "@/components/profile/password-form";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getAuthProvider } from "@/lib/auth/provider";
import { ROLE_LABEL } from "@/lib/auth/roles";
import { requireSession } from "@/lib/auth/session";
import { repository } from "@/lib/data/repositories";

export const metadata: Metadata = { title: "Profile" };

export default async function ProfilePage() {
  const session = await requireSession();
  const manager = session.managerId ? await repository.getUserById(session.managerId) : null;
  const realSignIn = getAuthProvider().name !== "mock";

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6">
      <PageHeader title="Profile" description="Your details and your password." />
      <Card className="py-5">
        <CardHeader className="px-5">
          <CardTitle className="text-base">Your details</CardTitle>
          <CardDescription>To change your name or email address, ask HR.</CardDescription>
        </CardHeader>
        <CardContent className="px-5">
          <dl className="grid gap-3 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-xs text-muted-foreground">Name</dt>
              <dd className="font-medium">{session.name}</dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Email</dt>
              <dd className="font-medium break-all">{session.email}</dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Role</dt>
              <dd className="font-medium">{ROLE_LABEL[session.role]}</dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Manager</dt>
              <dd className="font-medium">{manager?.name ?? "None"}</dd>
            </div>
          </dl>
        </CardContent>
      </Card>
      <Card className="py-5">
        <CardHeader className="px-5">
          <CardTitle className="text-base">Change password</CardTitle>
          <CardDescription>
            Enter your current password, then the new one. You&apos;ll stay signed in here and be
            signed out everywhere else.
          </CardDescription>
        </CardHeader>
        <CardContent className="px-5">
          {realSignIn ? (
            <PasswordForm />
          ) : (
            <p className="text-sm text-muted-foreground">
              Password changes aren&apos;t available with demo sign-in.
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
