import { atomically, mockDb } from "@/lib/data/mock/store";
import { MFA_AUDIT_ACTION, type MfaAuditStore, type MfaTargetStore } from "@/lib/mfa/store";
import { writeNotificationToMemory } from "@/lib/notifications/memory";

/** MfaAuditStore over the in-memory mock DB (TASK-046) — mirrors the Postgres store. */
export const memoryMfaAuditStore: MfaAuditStore = {
  async record({ userId, actorId, change }) {
    const now = new Date().toISOString();
    atomically(() => {
      if (change === "reset") {
        const user = mockDb.users.find((u) => u.id === userId);
        if (user) user.sessionsValidAfter = now;
      }
      mockDb.userAdminEvents.push({
        id: crypto.randomUUID(),
        userId,
        actorId,
        action: MFA_AUDIT_ACTION[change],
        oldValue: null,
        newValue: null,
        reason: null,
        occurredAt: now,
      });
      writeNotificationToMemory(
        [userId],
        "security.mfa_changed",
        { change },
        `mfa:${change}:${userId}:${crypto.randomUUID()}`,
        now,
      );
    });
  },
};

/** MfaTargetStore over the in-memory mock DB (TASK-064). */
export const memoryMfaTargetStore: MfaTargetStore = {
  async findTarget(userId) {
    const user = mockDb.users.find((u) => u.id === userId);
    if (!user) return null;
    return {
      id: user.id,
      authUserId: mockDb.authLinks.find((l) => l.userId === userId)?.authUserId ?? null,
    };
  },
};
