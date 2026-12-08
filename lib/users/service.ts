import { AppError } from "@/lib/api/errors";
import type { Session } from "@/lib/auth/session";
import type { User } from "@/lib/data/types";
import { logger } from "@/lib/logger";
import type { SortOf, TableRequest } from "@/lib/pagination/offset";
import type { UserAdminStore } from "@/lib/users/store";
import type { UserAdminEvent, UserAdminView } from "@/lib/users/types";
import { CreateUserSchema, DeactivateUserSchema, UpdateUserSchema } from "@/lib/users/validation";

export type UserAdminDeps = { store: UserAdminStore };
export const USER_EVENTS_LIMIT = 100;

type Actor = Pick<Session, "userId" | "role">;

function requireHr(session: Pick<Session, "role">) {
  if (session.role !== "hr_admin") {
    throw new AppError("FORBIDDEN", "Only HR Admins can manage users.");
  }
}
const invalid = (issues: { message: string }[] | undefined, fallback: string) =>
  new AppError("VALIDATION_ERROR", issues?.[0]?.message ?? fallback);

/** A manager must be an active manager or HR Admin (they decide requests). */
async function requireManager(store: UserAdminStore, managerId: string | null) {
  if (managerId === null) return;
  const m = await store.getUser(managerId);
  if (!m || !m.isActive || m.role === "employee") {
    throw new AppError("VALIDATION_ERROR", "Choose an active manager or HR Admin.");
  }
}

/** AC2: the last active HR Admin stays — checked first, so the message is always this one. */
async function keepAnHrAdmin(store: UserAdminStore, user: User) {
  if (user.role !== "hr_admin" || !user.isActive) return;
  const others = (await store.listUsers()).some(
    (u) => u.id !== user.id && u.role === "hr_admin" && u.isActive,
  );
  if (!others) throw new AppError("CONFLICT", "There must be at least one active HR Admin.");
}

async function requireUser(store: UserAdminStore, id: string): Promise<User> {
  const user = await store.getUser(id);
  if (!user) throw new AppError("NOT_FOUND", "That user doesn't exist.");
  return user;
}

/** /users and GET /api/users (HR only). */
export async function listUsersForAdmin(
  session: Pick<Session, "role">,
  { store }: UserAdminDeps,
): Promise<{ users: UserAdminView[]; events: UserAdminEvent[] }> {
  requireHr(session);
  const [users, events] = await Promise.all([
    store.listUsers(),
    store.listEvents(USER_EVENTS_LIMIT),
  ]);
  return { users, events };
}

/**
 * TASK-073 — the /users screen: one page of people (searched by name) and one of changes.
 * `managers` is everyone who can be chosen as a manager, whatever page is shown.
 */
export async function listUsersForScreen(
  session: Pick<Session, "role">,
  { q }: { q?: string },
  request: TableRequest<SortOf<"users">>,
  eventRequest: TableRequest<SortOf<"userEvents">>,
  { store }: UserAdminDeps,
) {
  requireHr(session);
  const [users, events, everyone] = await Promise.all([
    store.listUsersTable({ q }, request),
    store.listEventsTable(eventRequest),
    store.listUsers(),
  ]);
  return { users, events, managers: everyone.filter((u) => u.isActive && u.role !== "employee") };
}

/** TASK-083 — the /users "Users" tab: one page of people and the managers to choose from. */
export async function listUsersPage(
  session: Pick<Session, "role">,
  { q }: { q?: string },
  request: TableRequest<SortOf<"users">>,
  { store }: UserAdminDeps,
) {
  requireHr(session);
  const [users, everyone] = await Promise.all([
    store.listUsersTable({ q }, request),
    store.listUsers(),
  ]);
  return { users, managers: everyone.filter((u) => u.isActive && u.role !== "employee") };
}

/** TASK-073 (HR only): one numbered page of user changes, for /audit. */
export async function listUserEvents(
  session: Pick<Session, "role">,
  request: TableRequest<SortOf<"userEvents">>,
  { store }: UserAdminDeps,
) {
  requireHr(session);
  return store.listEventsTable(request);
}

/**
 * Add a person (D1): the row only — they sign in once an operator runs
 * `npm run user:invite -- <email>` (ADR-LeaveTrack-E004: identities are linked only by invite).
 */
export async function createUser(
  session: Actor,
  rawInput: unknown,
  { store }: UserAdminDeps,
): Promise<{ user: User }> {
  requireHr(session);
  const parsed = CreateUserSchema.safeParse(rawInput);
  if (!parsed.success) throw invalid(parsed.error.issues, "Invalid user.");
  await requireManager(store, parsed.data.managerId);
  const user = await store.create({ ...parsed.data, actorId: session.userId });
  logger.info({ event: "user.created", userId: user.id, by: session.userId }, "user created");
  return { user };
}

/** Change a role and/or manager (AC1: effective on the person's next request). */
export async function updateUser(
  session: Actor,
  id: string,
  rawInput: unknown,
  { store }: UserAdminDeps,
): Promise<{ user: User }> {
  requireHr(session);
  const parsed = UpdateUserSchema.safeParse(rawInput);
  if (!parsed.success) throw invalid(parsed.error.issues, "Invalid change.");
  const user = await requireUser(store, id);
  const { role, managerId } = parsed.data;
  if (role !== undefined && role !== user.role) {
    if (id === session.userId) {
      throw new AppError("FORBIDDEN", "You can't change your own role.");
    }
    if (role !== "hr_admin") await keepAnHrAdmin(store, user);
    if (role === "employee") {
      const people = await store.listUsers();
      if (people.find((u) => u.id === id)?.activeReports) {
        throw new AppError(
          "CONFLICT",
          "This person still manages people. Move their reports to another manager first.",
        );
      }
    }
  }
  if (managerId !== undefined) await requireManager(store, managerId);
  await store.update({ id, role, managerId, actorId: session.userId });
  logger.info({ event: "user.updated", userId: id, by: session.userId }, "user updated");
  return { user: await requireUser(store, id) };
}

/**
 * AC3 — deactivate (no hard delete). Their active reports move to `reassignTo` in the same
 * transaction (D3), so the reports' pending approvals follow; the person can't sign in and
 * decides nothing from now on. Their own pending requests stay for their approver (D4).
 */
export async function deactivateUser(
  session: Actor,
  id: string,
  rawInput: unknown,
  { store }: UserAdminDeps,
): Promise<{ user: User }> {
  requireHr(session);
  const parsed = DeactivateUserSchema.safeParse(rawInput ?? {});
  if (!parsed.success) throw invalid(parsed.error.issues, "Invalid request.");
  if (id === session.userId) {
    throw new AppError("FORBIDDEN", "You can't deactivate your own account.");
  }
  const user = await requireUser(store, id);
  if (!user.isActive) throw new AppError("CONFLICT", "This person is already deactivated.");
  await keepAnHrAdmin(store, user);
  const reports = (await store.listUsers()).find((u) => u.id === id)?.activeReports ?? 0;
  const reassignTo = parsed.data.reassignTo ?? null;
  if (reports > 0) {
    if (!reassignTo) {
      throw new AppError(
        "VALIDATION_ERROR",
        `Choose who ${user.name}'s ${reports === 1 ? "report moves" : `${reports} reports move`} to.`,
      );
    }
    if (reassignTo === id) {
      throw new AppError("VALIDATION_ERROR", "Choose someone else to take over their reports.");
    }
    await requireManager(store, reassignTo);
  }
  await store.deactivate({
    id,
    reassignTo: reports > 0 ? reassignTo : null,
    actorId: session.userId,
  });
  logger.info(
    { event: "user.deactivated", userId: id, reassignTo, by: session.userId },
    "user deactivated",
  );
  return { user: await requireUser(store, id) };
}

/** D5 — reactivate (audited the same way). */
export async function reactivateUser(
  session: Actor,
  id: string,
  { store }: UserAdminDeps,
): Promise<{ user: User }> {
  requireHr(session);
  const user = await requireUser(store, id);
  if (user.isActive) throw new AppError("CONFLICT", "This person is already active.");
  await store.reactivate({ id, actorId: session.userId });
  logger.info({ event: "user.reactivated", userId: id, by: session.userId }, "user reactivated");
  return { user: await requireUser(store, id) };
}
