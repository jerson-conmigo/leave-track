import { MailCheck } from "lucide-react";
import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { IdentityChanges } from "@/components/profile/identity-changes";
import { PasswordForm } from "@/components/profile/password-form";
import { PhotoControl } from "@/components/profile/photo-control";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getAuthProvider } from "@/lib/auth/provider";
import { ROLE_LABEL } from "@/lib/auth/roles";
import { requireSession } from "@/lib/auth/session";
import { repository } from "@/lib/data/repositories";
import { getIdentityChangeDeps, listMyIdentityChanges } from "@/lib/identity-changes";
import { getPhotoStore } from "@/lib/photos";

export const metadata: Metadata = { title: "Profile" };

const EMAIL_NOTICE: Record<string, string> = {
  confirmed: "Your new email address is confirmed. Use it to sign in from now on.",
  "pending-other":
    "That address is confirmed. Now open the link sent to your other address to finish the change.",
};

export default async function ProfilePage({ searchParams }: PageProps<"/profile">) {
  const session = await requireSession();
  const [manager, me, requests, photos] = await Promise.all([
    session.managerId ? repository.getUserById(session.managerId) : null,
    repository.getUserById(session.userId),
    listMyIdentityChanges(session, getIdentityChangeDeps()),
    getPhotoStore().withPhotos([session.userId]),
  ]);
  const realSignIn = getAuthProvider().name !== "mock";
  const emailParam = (await searchParams).email;
  const notice = typeof emailParam === "string" ? EMAIL_NOTICE[emailParam] : undefined;

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6">
      <PageHeader title="Profile" description="Your details, photo and password." />
      {notice ? (
        <Alert role="status">
          <MailCheck aria-hidden />
          <AlertDescription>{notice}</AlertDescription>
        </Alert>
      ) : null}
      <Card className="py-5">
        <CardHeader className="px-5">
          <CardTitle className="text-base">Your details</CardTitle>
          <CardDescription>
            Your name and sign-in email are part of your identity at work: HR approves changes to
            them. Your photo is yours to change.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-6 px-5">
          <PhotoControl
            userId={session.userId}
            name={session.name}
            photoVersion={photos.get(session.userId) ?? null}
            own
          />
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
          <IdentityChanges
            requests={requests}
            firstName={me?.firstName ?? session.name}
            lastName={me?.lastName ?? ""}
            realSignIn={realSignIn}
          />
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
