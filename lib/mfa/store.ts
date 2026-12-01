/** TASK-046 — what happened to someone's two-step verification. */
export type MfaChange = "enrolled" | "removed" | "reset";

/**
 * Persistence port for two-step verification EVENTS (TASK-046). Supabase Auth keeps the
 * authenticator apps themselves; LeaveTrack appends an audit row (user_admin_events, append-only)
 * and notifies the person in the SAME transaction — a security alert, so someone who enrols with a
 * stolen password is noticed.
 */
export interface MfaAuditStore {
  /** `actorId` null = an operator (the user:mfa-reset CLI). */
  record(input: { userId: string; actorId: string | null; change: MfaChange }): Promise<void>;
}

export const MFA_AUDIT_ACTION = {
  enrolled: "mfa_enrolled",
  removed: "mfa_removed",
  reset: "mfa_reset",
} as const satisfies Record<MfaChange, string>;
