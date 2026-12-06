import type { Role, User } from "@/lib/data/types";

/** TASK-043 — a user as HR administers them. */
export type UserAdminView = User & {
  managerName: string | null;
  /** Active people who report to this user. */
  activeReports: number;
  /** Linked to a sign-in identity (users.auth_user_id) — false = invite pending (D1). */
  linked: boolean;
};

export type UserAdminAction =
  | "created"
  | "role_changed"
  | "manager_changed"
  | "deactivated"
  | "reactivated"
  // TASK-045
  | "name_changed"
  | "email_changed"
  | "photo_changed"
  | "photo_removed"
  // TASK-046
  | "mfa_enrolled"
  | "mfa_removed"
  | "mfa_reset";

/** One audited change (AC4); actor null = the system (migration, seed, SQL). */
export type UserAdminEvent = {
  id: string;
  userId: string;
  userName: string;
  actorId: string | null;
  actorName: string | null;
  action: UserAdminAction;
  oldValue: unknown;
  newValue: unknown;
  /** TASK-045: why (HR name override, approved change). */
  reason?: string | null;
  occurredAt: string;
};

export type NewUser = {
  firstName: string;
  lastName: string;
  email: string;
  role: Role;
  managerId: string | null;
};
