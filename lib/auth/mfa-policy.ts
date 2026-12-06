import type { ProviderState } from "@/lib/auth/provider";
import type { Role } from "@/lib/data/types";

/**
 * TASK-046 (US-14) — who needs an authenticator-app (TOTP) code. Pure, so getSession, the
 * sign-in steps and the tests share one rule:
 *  - HR Admins, always (AC1) — the role comes from the users ROW, so a newly promoted HR Admin
 *    is caught on their next request;
 *  - anyone who added an authenticator app (optional for Employees and Managers).
 */
export function requiresTotp(role: Role, state: Pick<ProviderState, "hasVerifiedFactor">): boolean {
  return role === "hr_admin" || state.hasVerifiedFactor;
}

/** The provider session satisfies the rule: no code needed, or one was verified (aal2). */
export function totpSatisfied(role: Role, state: ProviderState): boolean {
  return !requiresTotp(role, state) || state.aal === "aal2";
}
