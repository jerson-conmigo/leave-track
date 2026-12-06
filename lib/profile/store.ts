/** TASK-044 — persistence port for the profile: revoking the person's other sessions. */
export interface ProfileStore {
  /** users.sessions_valid_after = `at`: sessions signed in before it are refused (AC2). */
  revokeOtherSessions(userId: string, at: Date): Promise<void>;
}
