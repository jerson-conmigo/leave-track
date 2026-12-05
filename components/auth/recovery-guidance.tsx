import { LifeBuoy } from "lucide-react";

/**
 * TASK-046 (AC2) — what to do if you lose your authenticator app. Supabase has no backup codes
 * (ADR-LeaveTrack-E014): a second device, then an HR reset (npm run user:mfa-reset).
 */
export function RecoveryGuidance({ hrAdmin }: { hrAdmin: boolean }) {
  return (
    <section
      aria-labelledby="recovery-guidance"
      className="flex gap-3 rounded-lg border bg-muted/40 p-4 text-sm"
    >
      <LifeBuoy className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden />
      <div className="flex flex-col gap-1">
        <h2 id="recovery-guidance" className="font-medium">
          If you lose your phone
        </h2>
        <p className="text-muted-foreground">
          Add a second authenticator app (for example on a tablet or in a password manager) from
          your Profile, so one lost device doesn&apos;t lock you out.
        </p>
        <p className="text-muted-foreground">
          {hrAdmin
            ? "If you lose access to all of them, ask another HR Admin or your IT administrator to reset your two-step verification. You'll set it up again at your next sign-in."
            : "If you lose access to all of them, ask HR to reset your two-step verification."}
        </p>
      </div>
    </section>
  );
}
