/** TASK-046 — what happened to someone's two-step verification. */
export type MfaChange = "enrolled" | "removed" | "reset";

/**
 * Persistence port for two-step verification EVENTS (TASK-046). Supabase Auth keeps the
 * authenticator apps themselves; LeaveTrack appends an audit row (user_admin_events, append-only)
 * and notifies the person in the SAME transaction — a security alert, so someone who enrols with a
 * stolen password is noticed.
 */
export interface MfaAuditStore {
  /**
   * `actorId` null = an operator (the user:mfa-reset CLI). A `reset` also signs the person out of
   * every app session (users.sessions_valid_after), in the same transaction (TASK-064 AC2).
   */
  record(input: { userId: string; actorId: string | null; change: MfaChange }): Promise<void>;
}

export const MFA_AUDIT_ACTION = {
  enrolled: "mfa_enrolled",
  removed: "mfa_removed",
  reset: "mfa_reset",
} as const satisfies Record<MfaChange, string>;

/** TASK-064 — who an HR Admin is about to reset: the provider identity behind a users row. */
export interface MfaTargetStore {
  /** null = no such user; `authUserId` null = no sign-in yet (invite pending). */
  findTarget(userId: string): Promise<{ id: string; authUserId: string | null } | null>;
}
