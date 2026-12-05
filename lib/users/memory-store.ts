import { atomically, mockDb } from "@/lib/data/mock/store";
import { numbered } from "@/lib/data/mock/numbered";
import { displayName } from "@/lib/data/names";
import { toCursorTimestamp } from "@/lib/pagination/cursor";
import type { User } from "@/lib/data/types";
import type { UserAdminStore } from "@/lib/users/store";
import type { UserAdminAction } from "@/lib/users/types";

/**
 * UserAdminStore over the in-memory mock DB (TASK-043) — mirrors the users_admin_guard trigger
 * (same SQLSTATE + constraint names, so lib/db/errors.ts maps them identically) and the
 * users_admin_audit trigger.
 */
const dbError = (code: string, constraint: string) =>
  Object.assign(new Error(`${constraint} violated`), { code, constraint });

function event(
  userId: string,
  actorId: string | null,
  action: UserAdminAction,
  oldValue: unknown,
  newValue: unknown,
  now: string,
) {
  mockDb.userAdminEvents.push({
    id: crypto.randomUUID(),
    userId,
    actorId,
    action,
    oldValue,
    newValue,
    occurredAt: now,
  });
}

const byId = (id: string) => mockDb.users.find((u) => u.id === id);

/** The checks of public.users_admin_guard for `next` replacing `prev` (null = insert). */
function guard(prev: User | null, next: User) {
  if (
    prev &&
    prev.role === "hr_admin" &&
    prev.isActive &&
    (next.role !== "hr_admin" || !next.isActive) &&
    !mockDb.users.some((u) => u.id !== next.id && u.role === "hr_admin" && u.isActive)
  ) {
    throw dbError("23514", "users_last_hr_admin");
  }
  if (next.managerId === next.id) throw dbError("23514", "users_not_own_manager");
  if (next.managerId && (!prev || next.managerId !== prev.managerId)) {
    if (!byId(next.managerId)?.isActive) throw dbError("23514", "users_manager_active");
    let cursor: string | null = next.managerId;
    for (let depth = 0; cursor && depth < 1000; depth++) {
      if (cursor === next.id) throw dbError("23514", "users_manager_cycle");
      cursor = byId(cursor)?.managerId ?? null;
    }
  }
  if (
    prev?.isActive &&
    !next.isActive &&
    mockDb.users.some((r) => r.managerId === next.id && r.isActive && r.id !== next.id)
  ) {
    throw dbError("23514", "users_manager_has_reports");
  }
}

/** Apply one change to a user — guard, write, audit (one row per changed field). */
function change(id: string, patch: Partial<User>, actorId: string, now: string) {
  const user = byId(id);
  if (!user) return;
  const next = { ...user, ...patch };
  guard(user, next);
  if (next.role !== user.role) event(id, actorId, "role_changed", user.role, next.role, now);
  if (next.managerId !== user.managerId) {
    event(id, actorId, "manager_changed", user.managerId, next.managerId, now);
  }
  if (next.isActive !== user.isActive) {
    event(
      id,
      actorId,
      next.isActive ? "reactivated" : "deactivated",
      user.isActive,
      next.isActive,
      now,
    );
  }
  Object.assign(user, patch);
}

export const memoryUserAdminStore: UserAdminStore = {
  async listUsers() {
    return [...mockDb.users]
      .sort((a, b) => Number(b.isActive) - Number(a.isActive) || a.name.localeCompare(b.name))
      .map((u) => ({
        ...u,
        managerName: u.managerId ? (byId(u.managerId)?.name ?? null) : null,
        activeReports: mockDb.users.filter((r) => r.managerId === u.id && r.isActive).length,
        linked: mockDb.authLinks.some((l) => l.userId === u.id),
      }));
  },

  async listUsersTable({ q }, request) {
    const needle = q?.toLowerCase();
    const rows = (await memoryUserAdminStore.listUsers()).filter(
      (u) => !needle || u.name.toLowerCase().includes(needle),
    );
    // Seeded people have no "created" event: they are older than any anchor.
    const createdAt = (id: string) =>
      mockDb.userAdminEvents.find((e) => e.userId === id && e.action === "created")?.occurredAt ??
      "2000-01-01T00:00:00.000Z";
    const name = (u: { name: string }) => u.name.toLowerCase();
    return numbered(
      rows,
      request,
      (u) => ({ t: toCursorTimestamp(createdAt(u.id)), i: u.id }),
      {
        status: (u) => Number(!u.isActive),
        name,
        role: (u) => u.role,
        // SQL sorts "no manager" (NULL) as the largest.
        manager: (u) => u.managerName?.toLowerCase() ?? "\uffff",
      },
      { status: name, role: name, manager: name },
    );
  },

  async listEventsTable(request) {
    // Stored in the order written, which is what `seq` is in SQL.
    const rows = (await memoryUserAdminStore.listEvents(Number.MAX_SAFE_INTEGER))
      .reverse()
      .map((e, seq) => ({ e, seq }));
    const newestFirst = (row: { seq: number }) => -row.seq;
    const page = numbered(
      rows,
      request,
      ({ e }) => ({ t: toCursorTimestamp(e.occurredAt), i: e.id }),
      {
        when: (row) => row.seq,
        person: ({ e }) => e.userName.toLowerCase(),
        by: ({ e }) => e.actorName?.toLowerCase() ?? "\uffff",
      },
      { person: newestFirst, by: newestFirst },
    );
    return { ...page, items: page.items.map((row) => row.e) };
  },

  async getUser(id) {
    const u = byId(id);
    return u ? { ...u } : null;
  },

  async create({ firstName, lastName, email, role, managerId, actorId }) {
    if (mockDb.users.some((u) => u.email.toLowerCase() === email.toLowerCase())) {
      throw dbError("23505", "users_email_lower_key");
    }
    const user: User = {
      id: crypto.randomUUID(),
      firstName,
      lastName,
      name: displayName(firstName, lastName),
      email,
      role,
      managerId,
      isActive: true,
    };
    guard(null, user);
    const now = new Date().toISOString();
    atomically(() => {
      mockDb.users.push(user);
      event(user.id, actorId, "created", null, { role, managerId, isActive: true }, now);
    });
    return { ...user };
  },

  async update({ id, role, managerId, actorId }) {
    const now = new Date().toISOString();
    atomically(() => {
      if (role !== undefined) change(id, { role }, actorId, now);
      if (managerId !== undefined) change(id, { managerId }, actorId, now);
    });
  },

  async deactivate({ id, reassignTo, actorId }) {
    const now = new Date().toISOString();
    atomically(() => {
      if (reassignTo) {
        // The person taking over keeps their place (mirrors the SQL): if they reported to the
        // leaver, they now report to the leaver's own manager — never to themselves.
        if (byId(reassignTo)?.managerId === id) {
          change(reassignTo, { managerId: byId(id)!.managerId }, actorId, now);
        }
        for (const r of mockDb.users.filter(
          (u) => u.managerId === id && u.isActive && u.id !== id && u.id !== reassignTo,
        )) {
          change(r.id, { managerId: reassignTo }, actorId, now);
        }
      }
      change(id, { isActive: false }, actorId, now);
    });
  },

  async reactivate({ id, actorId }) {
    const now = new Date().toISOString();
    atomically(() => change(id, { isActive: true }, actorId, now));
  },

  async listEvents(limit) {
    return [...mockDb.userAdminEvents]
      .reverse()
      .slice(0, limit)
      .map((e) => ({
        ...e,
        reason: e.reason ?? null,
        userName: byId(e.userId)?.name ?? "Unknown",
        actorName: e.actorId ? (byId(e.actorId)?.name ?? null) : null,
      }));
  },
};
