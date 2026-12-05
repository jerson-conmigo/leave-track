/**
 * TASK-045 (US-20) — a person asks to change their sign-in email or their name; HR approves or
 * rejects (never their own). Email: approved → the person confirms through Supabase Auth →
 * `confirmed` (only then does users.email change). Name: approved → `applied` at once.
 */
export type IdentityChangeKind = "email" | "name";
export type IdentityChangeStatus =
  "pending" | "approved" | "rejected" | "cancelled" | "confirmed" | "applied" | "expired";

/** An approved email change not confirmed within this many days expires (D4). */
export const EMAIL_CHANGE_TTL_DAYS = 7;

export type IdentityChangeRequest = {
  id: string;
  userId: string;
  kind: IdentityChangeKind;
  newEmail: string | null;
  newFirstName: string | null;
  newLastName: string | null;
  reason: string | null;
  status: IdentityChangeStatus;
  decidedBy: string | null;
  decidedAt: string | null;
  decisionReason: string | null;
  createdAt: string;
};

export type IdentityChangeView = IdentityChangeRequest & {
  employeeName: string;
  currentEmail: string;
  decidedByName: string | null;
};

export type IdentityChangeEventAction =
  | "requested"
  | "approved"
  | "rejected"
  | "cancelled"
  | "confirmation_sent"
  | "confirmed"
  | "applied"
  | "expired";

export type IdentityChangeEventView = {
  id: string;
  requestId: string;
  kind: IdentityChangeKind;
  employeeName: string;
  actorName: string | null;
  action: IdentityChangeEventAction;
  reason: string | null;
  occurredAt: string;
};
