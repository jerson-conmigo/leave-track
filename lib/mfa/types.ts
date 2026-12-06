import type { TotpEnrolment } from "@/lib/auth/provider";

// Client components may not import lib/auth/provider (tests/auth/session-boundary.test.ts).
export type { TotpEnrolment, TotpFactor } from "@/lib/auth/provider";

/** TASK-046 — shared by the sign-in step and Profile (client components import these types). */
export type StartEnrolmentResult =
  { ok: true; enrolment: TotpEnrolment } | { ok: false; error: string };
export type MfaFormState = { error?: string; done?: boolean };
