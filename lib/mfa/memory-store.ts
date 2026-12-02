import { atomically, mockDb } from "@/lib/data/mock/store";
import { MFA_AUDIT_ACTION, type MfaAuditStore } from "@/lib/mfa/store";
import { writeNotificationToMemory } from "@/lib/notifications/memory";

/** MfaAuditStore over the in-memory mock DB (TASK-046) — mirrors the Postgres store. */
export const memoryMfaAuditStore: MfaAuditStore = {
  async record({ userId, actorId, change }) {
    const now = new Date().toISOString();
    atomically(() => {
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
