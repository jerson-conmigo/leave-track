import type { Metadata } from "next";
import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";
import {
  cancelMfaAction,
  startSignInEnrolmentAction,
  verifyMfaAction,
} from "@/app/(public)/login/mfa/actions";
import { MfaChallengeForm } from "@/components/auth/mfa-challenge-form";
import { RecoveryGuidance } from "@/components/auth/recovery-guidance";
import { TotpSetup } from "@/components/auth/totp-setup";
import { Brand } from "@/components/layout/brand";
import { Button } from "@/components/ui/button";
import { fromCookieJar } from "@/lib/auth/cookie-io";
import { requiresTotp } from "@/lib/auth/mfa-policy";
import { getAuthProvider } from "@/lib/auth/provider";
import { MAX_REDIRECT_LENGTH, safeRedirectPath } from "@/lib/auth/roles";
import { getSession } from "@/lib/auth/session";
import { repository } from "@/lib/data/repositories";
import { resolvePendingSignIn } from "@/lib/mfa";

export const metadata: Metadata = { title: "Two-step verification" };
// The provider is runtime configuration: never prerender a mock-mode 404 into the build.
export const dynamic = "force-dynamic";

const RESTART: Record<string, string> = {
  "no-session": "/login?error=mfa-expired",
  "not-linked": "/login?error=not-linked",
  deactivated: "/login?error=deactivated",
};

/**
 * TASK-046 (US-14) — the second step of signing in, after a password or an emailed code:
 *  - someone with an authenticator app enters a code from it;
 *  - an HR Admin without one sets it up first (QR code; AC1, AC2).
 * Who is signing in comes from the live provider session only. No app session exists yet.
 */
export default async function MfaStepPage({ searchParams }: PageProps<"/login/mfa">) {
  const provider = getAuthProvider();
  if (provider.name !== "supabase") notFound();
  const { next } = await searchParams;
  const nextPath =
    typeof next === "string" && next.length <= MAX_REDIRECT_LENGTH ? next : undefined;
  if (await getSession()) redirect(safeRedirectPath(nextPath));

  const pending = await resolvePendingSignIn(provider, fromCookieJar(await cookies()), (id) =>
    repository.getUserByAuthUserId(id),
  );
  if (!pending.ok) redirect(RESTART[pending.reason] ?? "/login");
  const { user, state } = pending;
  if (!requiresTotp(user.role, state)) redirect("/login"); // nothing to do here
  const enrol = !state.hasVerifiedFactor; // first use: an HR Admin without an app yet
  const hrAdmin = user.role === "hr_admin";

  return (
    <main className="flex min-h-dvh items-center justify-center px-4 py-10 sm:px-8">
      <div className="flex w-full max-w-md flex-col gap-6">
        <Brand />
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            {enrol ? "Set up two-step verification" : "Two-step verification"}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {enrol
              ? "HR Admins sign in with a password and a code from an authenticator app. Set one up now — it takes a minute."
              : "Enter the code from your authenticator app to finish signing in."}
          </p>
        </div>
        {enrol ? (
          <TotpSetup
            start={startSignInEnrolmentAction}
            confirm={verifyMfaAction}
            next={nextPath}
            startLabel="Set up authenticator app"
            submitLabel="Verify and sign in"
          />
        ) : (
          <MfaChallengeForm next={nextPath} />
        )}
        <RecoveryGuidance hrAdmin={hrAdmin} />
        <form action={cancelMfaAction}>
          <Button type="submit" variant="link" className="h-auto min-h-11 px-0 md:min-h-0">
            Use a different account
          </Button>
        </form>
      </div>
    </main>
  );
}
