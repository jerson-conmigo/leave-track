import { MailCheck } from "lucide-react";
import type { Metadata } from "next";
import { cookies } from "next/headers";
import { RecoveryGuidance } from "@/components/auth/recovery-guidance";
import { PageHeader } from "@/components/layout/page-header";
import { IdentityChanges } from "@/components/profile/identity-changes";
import { MfaSettings } from "@/components/profile/mfa-settings";
import { PasswordForm } from "@/components/profile/password-form";
import { PhotoControl } from "@/components/profile/photo-control";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { fromCookieJar } from "@/lib/auth/cookie-io";
import { getAuthProvider } from "@/lib/auth/provider";
import { ROLE_LABEL } from "@/lib/auth/roles";
import { requireSession } from "@/lib/auth/session";
import { repository } from "@/lib/data/repositories";
import { getIdentityChangeDeps, listMyIdentityChanges } from "@/lib/identity-changes";
import { getMfaAuditStore, listMyAuthenticators } from "@/lib/mfa";
import { twoStepAvailable } from "@/lib/settings";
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
  const provider = getAuthProvider();
  const realSignIn = provider.name !== "mock";
  // TASK-046: your authenticator apps (null in demo sign-in, or if the provider can't be asked).
  const factors = realSignIn
    ? await listMyAuthenticators({
        provider,
        io: fromCookieJar(await cookies()),
        audit: getMfaAuditStore(),
        optInAllowed: twoStepAvailable,
      })
    : null;
  // TASK-063: HR Admins always may add one; everyone else only while HR has allowed it.
  const canAddTwoStep = session.role === "hr_admin" || (realSignIn && (await twoStepAvailable()));
  const emailParam = (await searchParams).email;
  const notice = typeof emailParam === "string" ? EMAIL_NOTICE[emailParam] : undefined;

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6">
      <PageHeader
        title="Profile"
        description="Your details, photo, password and two-step verification."
      />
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
      <Card className="py-5">
        <CardHeader className="px-5">
          <CardTitle className="text-base">Two-step verification</CardTitle>
          <CardDescription>
            {!realSignIn
              ? "Available when you sign in with your own account."
              : session.role === "hr_admin"
                ? "Required for HR Admins: you sign in with your password and a code from an authenticator app."
                : canAddTwoStep
                  ? "Optional: also ask for a code from an authenticator app on your phone each time you sign in. You can turn it on or off here."
                  : "HR hasn't turned on two-step verification yet."}
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-5 px-5">
          {!realSignIn ? (
            <p className="text-sm text-muted-foreground">
              Two-step verification isn&apos;t available with demo sign-in.
            </p>
          ) : factors === null ? (
            <p role="alert" className="text-sm text-destructive">
              We couldn&apos;t load your authenticator apps. Refresh the page to try again.
            </p>
          ) : (
            <>
              <MfaSettings
                factors={factors}
                hrAdmin={session.role === "hr_admin"}
                canAdd={canAddTwoStep}
              />
              {factors.length > 0 || canAddTwoStep ? (
                <RecoveryGuidance hrAdmin={session.role === "hr_admin"} />
              ) : null}
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
