import type { User } from "@/lib/data/types";
import type { NewUser, UserAdminEvent, UserAdminView } from "@/lib/users/types";

/**
 * Persistence port for user administration (TASK-043). Every write records the HR Admin as the
 * actor of the audit row (Postgres: the leavetrack.actor_id setting read by the users trigger;
 * memory: mirrored). The guards (last active HR Admin, manager cycles, active manager, reports
 * still assigned) are enforced by the database and mirrored with the same constraint names.
 */
export interface UserAdminStore {
  listUsers(): Promise<UserAdminView[]>;
  getUser(id: string): Promise<User | null>;
  create(input: NewUser & { actorId: string }): Promise<User>;
  update(input: {
    id: string;
    role?: User["role"];
    managerId?: string | null;
    actorId: string;
  }): Promise<void>;
  /**
   * One transaction: move the ACTIVE reports to `reassignTo`, then deactivate (D3). If
   * `reassignTo` is one of those reports, they take the leaver's own manager instead.
   */
  deactivate(input: { id: string; reassignTo: string | null; actorId: string }): Promise<void>;
  reactivate(input: { id: string; actorId: string }): Promise<void>;
  /** Newest first, at most `limit`. */
  listEvents(limit: number): Promise<UserAdminEvent[]>;
}
