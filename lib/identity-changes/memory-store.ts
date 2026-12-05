import { numbered } from "@/lib/data/mock/numbered";
import { toCursorTimestamp } from "@/lib/pagination/cursor";
import { atomically, mockDb } from "@/lib/data/mock/store";
import { displayName } from "@/lib/data/names";
import type { IdentityChangeStore } from "@/lib/identity-changes/store";
import type {
  IdentityChangeEventAction,
  IdentityChangeRequest,
  IdentityChangeStatus,
} from "@/lib/identity-changes/types";
import { writeNotificationToMemory } from "@/lib/notifications/memory";

/**
 * IdentityChangeStore over the in-memory mock DB (TASK-045) — mirrors the migration's checks and
 * triggers with the same SQLSTATE + constraint names, so lib/db/errors.ts maps them identically.
 */
const dbError = (code: string, constraint: string) =>
  Object.assign(new Error(`${constraint} violated`), { code, constraint });

const byId = (id: string) => mockDb.users.find((u) => u.id === id);
const nameOf = (id: string | null) => (id ? (byId(id)?.name ?? null) : null);
const OPEN: IdentityChangeStatus[] = ["pending", "approved"];

function event(
  requestId: string,
  actorId: string | null,
  action: IdentityChangeEventAction,
  reason: string | null,
  now: string,
) {
  mockDb.identityChangeEvents.push({
    id: crypto.randomUUID(),
    requestId,
    actorId,
    action,
    reason,
    occurredAt: now,
  });
}

/** identity_change_requests_transition: forward moves only. */
function move(
  r: IdentityChangeRequest,
  to: IdentityChangeStatus,
  patch: Partial<IdentityChangeRequest> = {},
) {
  const ok =
    (r.status === "pending" && ["approved", "rejected", "cancelled", "applied"].includes(to)) ||
    (r.status === "approved" &&
      r.kind === "email" &&
      ["confirmed", "expired", "cancelled"].includes(to));
  if (!ok) throw dbError("23001", "identity_change_requests_transition");
  const next = { ...r, ...patch, status: to };
  if (next.decidedBy && next.decidedBy === next.userId) {
    throw dbError("23514", "identity_change_requests_not_own");
  }
  if (to === "rejected" && (next.decisionReason ?? "").trim().length < 3) {
    throw dbError("23514", "identity_change_requests_reject_reason");
  }
  Object.assign(r, next);
}

/** The users_admin_audit trigger's name / email rows (with the reason). */
function changeUser(
  userId: string,
  patch: { firstName?: string; lastName?: string; email?: string },
  actorId: string | null,
  reason: string | null,
  now: string,
) {
  const user = byId(userId);
  if (!user) return;
  if (patch.email !== undefined && patch.email !== user.email) {
    const taken = mockDb.users.some(
      (u) => u.id !== userId && u.email.toLowerCase() === patch.email!.toLowerCase(),
    );
    if (taken) throw dbError("23505", "users_email_lower_key");
    mockDb.userAdminEvents.push({
      id: crypto.randomUUID(),
      userId,
      actorId,
      action: "email_changed",
      oldValue: user.email,
      newValue: patch.email,
      reason,
      occurredAt: now,
    });
    user.email = patch.email;
  }
  if (patch.firstName !== undefined) {
    if (patch.firstName.trim().length < 1) throw dbError("23514", "users_first_name_present");
    const name = displayName(patch.firstName, patch.lastName ?? "");
    if (name !== user.name) {
      mockDb.userAdminEvents.push({
        id: crypto.randomUUID(),
        userId,
        actorId,
        action: "name_changed",
        oldValue: user.name,
        newValue: name,
        reason,
        occurredAt: now,
      });
    }
    user.firstName = patch.firstName.trim();
    user.lastName = (patch.lastName ?? "").trim();
    user.name = name;
  }
}

const view = (r: IdentityChangeRequest) => ({
  ...r,
  employeeName: nameOf(r.userId) ?? "Unknown",
  currentEmail: byId(r.userId)?.email ?? "",
  decidedByName: nameOf(r.decidedBy),
});
const newestFirst = (a: IdentityChangeRequest, b: IdentityChangeRequest) =>
  b.createdAt.localeCompare(a.createdAt);
const hrAdmins = () =>
  mockDb.users.filter((u) => u.role === "hr_admin" && u.isActive).map((u) => u.id);
const find = (id: string) => mockDb.identityChangeRequests.find((r) => r.id === id);

export const memoryIdentityChangeStore: IdentityChangeStore = {
  async listMine(userId) {
    return mockDb.identityChangeRequests
      .filter((r) => r.userId === userId)
      .sort(newestFirst)
      .map(view);
  },

  async listQueue() {
    return mockDb.identityChangeRequests
      .filter((r) => OPEN.includes(r.status))
      .sort((a, b) => a.createdAt.localeCompare(b.createdAt))
      .map(view);
  },

  async get(id) {
    const r = find(id);
    return r ? { ...r } : null;
  },

  async hasOtherHrAdmin(userId) {
    return hrAdmins().some((id) => id !== userId);
  },

  async emailInUse(email, exceptUserId) {
    return mockDb.users.some(
      (u) => u.id !== exceptUserId && u.email.toLowerCase() === email.toLowerCase(),
    );
  },

  async create(input) {
    const now = new Date().toISOString();
    return atomically(() => {
      if (
        mockDb.identityChangeRequests.some(
          (r) => r.userId === input.userId && r.kind === input.kind && OPEN.includes(r.status),
        )
      ) {
        throw dbError("23505", "identity_change_requests_one_open");
      }
      if (input.kind === "name" && (input.reason ?? "").trim().length < 3) {
        throw dbError("23514", "identity_change_requests_name_reason");
      }
      const r: IdentityChangeRequest = {
        id: crypto.randomUUID(),
        ...input,
        status: "pending",
        decidedBy: null,
        decidedAt: null,
        decisionReason: null,
        createdAt: now,
      };
      mockDb.identityChangeRequests.push(r);
      event(r.id, input.userId, "requested", input.reason, now);
      const employeeName = nameOf(input.userId) ?? "Someone";
      writeNotificationToMemory(
        hrAdmins().filter((id) => id !== input.userId),
        "identity_change.requested",
        { requestId: r.id, kind: r.kind, employeeId: r.userId, employeeName },
        `identity_change:${r.id}:requested`,
        now,
      );
      return { ...r };
    });
  },

  async cancel({ id, actorId }) {
    const now = new Date().toISOString();
    atomically(() => {
      const r = find(id);
      if (!r) return;
      move(r, "cancelled");
      event(id, actorId, "cancelled", null, now);
    });
  },

  async approve({ id, actorId }) {
    const now = new Date().toISOString();
    return atomically(() => {
      const r = find(id);
      if (!r) throw dbError("23001", "identity_change_requests_transition");
      const decision = { decidedBy: actorId, decidedAt: now };
      if (r.kind === "name") {
        move(r, "applied", decision);
        changeUser(
          r.userId,
          { firstName: r.newFirstName!, lastName: r.newLastName ?? "" },
          actorId,
          r.reason,
          now,
        );
        event(id, actorId, "applied", null, now);
      } else {
        move(r, "approved", decision);
        event(id, actorId, "approved", null, now);
      }
      writeNotificationToMemory(
        [r.userId],
        "identity_change.decided",
        {
          requestId: id,
          kind: r.kind,
          decision: r.status,
          decidedByName: nameOf(actorId) ?? "HR",
          reason: null,
        },
        `identity_change:${id}:${r.status}`,
        now,
      );
      return { ...r };
    });
  },

  async reject({ id, actorId, reason }) {
    const now = new Date().toISOString();
    atomically(() => {
      const r = find(id);
      if (!r) throw dbError("23001", "identity_change_requests_transition");
      move(r, "rejected", { decidedBy: actorId, decidedAt: now, decisionReason: reason });
      event(id, actorId, "rejected", reason, now);
      writeNotificationToMemory(
        [r.userId],
        "identity_change.decided",
        {
          requestId: id,
          kind: r.kind,
          decision: "rejected",
          decidedByName: nameOf(actorId) ?? "HR",
          reason,
        },
        `identity_change:${id}:rejected`,
        now,
      );
    });
  },

  async markConfirmationSent({ id, actorId }) {
    const now = new Date().toISOString();
    atomically(() => event(id, actorId, "confirmation_sent", null, now));
  },

  async expire(id) {
    const now = new Date().toISOString();
    atomically(() => {
      const r = find(id);
      if (!r || r.status !== "approved") return;
      move(r, "expired");
      event(id, null, "expired", null, now);
    });
  },

  async confirmEmail({ userId, email }) {
    const now = new Date().toISOString();
    return atomically(() => {
      const r = mockDb.identityChangeRequests.find(
        (x) =>
          x.userId === userId &&
          x.kind === "email" &&
          x.status === "approved" &&
          x.newEmail?.toLowerCase() === email.toLowerCase(),
      );
      if (!r) return false;
      move(r, "confirmed");
      changeUser(userId, { email: r.newEmail! }, userId, null, now);
      event(r.id, userId, "confirmed", null, now);
      writeNotificationToMemory(
        [userId],
        "identity_change.applied",
        { kind: "email", byName: null, reason: null },
        `identity_change:${r.id}:confirmed`,
        now,
      );
      return true;
    });
  },

  async overrideName({ userId, firstName, lastName, reason, actorId }) {
    const now = new Date().toISOString();
    atomically(() => {
      changeUser(userId, { firstName, lastName }, actorId, reason, now);
      writeNotificationToMemory(
        [userId],
        "identity_change.applied",
        { kind: "name", byName: nameOf(actorId), reason },
        `name_override:${userId}:${now}`,
        now,
      );
    });
  },

  async listEventsTable(request) {
    // Stored in the order written, which is what `seq` is in SQL.
    const rows = (await memoryIdentityChangeStore.listEvents(Number.MAX_SAFE_INTEGER))
      .reverse()
      .map((e, seq) => ({ e, seq }));
    const newestFirst = (row: { seq: number }) => -row.seq;
    const page = numbered(
      rows,
      request,
      ({ e }) => ({ t: toCursorTimestamp(e.occurredAt), i: e.id }),
      {
        when: (row) => row.seq,
        person: ({ e }) => e.employeeName.toLowerCase(),
        action: ({ e }) => e.action,
        by: ({ e }) => e.actorName?.toLowerCase() ?? "\uffff",
      },
      { person: newestFirst, action: newestFirst, by: newestFirst },
    );
    return { ...page, items: page.items.map((row) => row.e) };
  },

  async listEvents(limit) {
    return [...mockDb.identityChangeEvents]
      .reverse()
      .slice(0, limit)
      .map((e) => {
        const r = find(e.requestId);
        return {
          id: e.id,
          requestId: e.requestId,
          kind: r?.kind ?? "name",
          employeeName: nameOf(r?.userId ?? null) ?? "Unknown",
          actorName: nameOf(e.actorId),
          action: e.action,
          reason: e.reason,
          occurredAt: e.occurredAt,
        };
      });
  },
};
