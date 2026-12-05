import type { SortOf, TablePage, TableRequest } from "@/lib/pagination/offset";
import type {
  IdentityChangeEventView,
  IdentityChangeKind,
  IdentityChangeRequest,
  IdentityChangeView,
} from "@/lib/identity-changes/types";

/**
 * Persistence port for identity changes (TASK-045). Every write is one transaction with its
 * event row and notifications; the actor (and reason) reach the users audit trigger through the
 * leavetrack.actor_id / leavetrack.reason settings. The database enforces the transitions, one
 * open request per person and kind, never deciding your own, and reasons.
 */
export interface IdentityChangeStore {
  listMine(userId: string): Promise<IdentityChangeView[]>;
  /** HR queue: pending requests, and approved email changes waiting for confirmation. */
  listQueue(): Promise<IdentityChangeView[]>;
  get(id: string): Promise<IdentityChangeRequest | null>;
  /** Is there an active HR Admin other than this person (someone who can decide their request)? */
  hasOtherHrAdmin(userId: string): Promise<boolean>;
  /** Is this email (any case) someone else's sign-in email? */
  emailInUse(email: string, exceptUserId: string): Promise<boolean>;
  create(input: {
    userId: string;
    kind: IdentityChangeKind;
    newEmail: string | null;
    newFirstName: string | null;
    newLastName: string | null;
    reason: string | null;
  }): Promise<IdentityChangeRequest>;
  cancel(input: { id: string; actorId: string }): Promise<void>;
  /** Name → applied (users updated); email → approved (the person confirms next). */
  approve(input: { id: string; actorId: string }): Promise<IdentityChangeRequest>;
  reject(input: { id: string; actorId: string; reason: string }): Promise<void>;
  markConfirmationSent(input: { id: string; actorId: string }): Promise<void>;
  /** An approved email change past its time limit (system actor). */
  expire(id: string): Promise<void>;
  /**
   * The provider confirmed `email` for this person: if it matches their APPROVED email request,
   * users.email changes now and the request is confirmed. False = nothing matched.
   */
  confirmEmail(input: { userId: string; email: string }): Promise<boolean>;
  overrideName(input: {
    userId: string;
    firstName: string;
    lastName: string;
    reason: string;
    actorId: string;
  }): Promise<void>;
  /** TASK-073: one numbered page of the history. */
  listEventsTable(
    request: TableRequest<SortOf<"identityEvents">>,
  ): Promise<TablePage<IdentityChangeEventView>>;
  listEvents(limit: number): Promise<IdentityChangeEventView[]>;
}
