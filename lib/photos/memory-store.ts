import { atomically, mockDb } from "@/lib/data/mock/store";
import { writeNotificationToMemory } from "@/lib/notifications/memory";
import type { PhotoStore } from "@/lib/photos/store";
import { MAX_PHOTO_BYTES } from "@/lib/photos/types";

/** PhotoStore over the in-memory mock DB (TASK-045) — mirrors the checks and audit trigger. */
const dbError = (code: string, constraint: string) =>
  Object.assign(new Error(`${constraint} violated`), { code, constraint });
const nameOf = (id: string) => mockDb.users.find((u) => u.id === id)?.name ?? null;

function audit(
  userId: string,
  actorId: string,
  action: "photo_changed" | "photo_removed",
  now: string,
) {
  mockDb.userAdminEvents.push({
    id: crypto.randomUUID(),
    userId,
    actorId,
    action,
    oldValue: null,
    newValue: null,
    reason: null,
    occurredAt: now,
  });
  if (actorId !== userId) {
    writeNotificationToMemory(
      [userId],
      "identity_change.applied",
      {
        kind: action === "photo_changed" ? "photo" : "photo_removed",
        byName: nameOf(actorId),
        reason: null,
      },
      `${action}:${userId}:${now}`,
      now,
    );
  }
}

export const memoryPhotoStore: PhotoStore = {
  async get(userId) {
    const p = mockDb.userPhotos.find((x) => x.userId === userId);
    return p ? { content: p.content, mime: p.mime, updatedAt: p.updatedAt } : null;
  },

  async withPhotos(userIds) {
    return new Map(
      mockDb.userPhotos
        .filter((p) => userIds.includes(p.userId))
        .map((p) => [p.userId, p.updatedAt]),
    );
  },

  async put({ userId, content, mime, actorId }) {
    if (content.length < 1 || content.length > MAX_PHOTO_BYTES)
      throw dbError("23514", "user_photos_size");
    const now = new Date().toISOString();
    atomically(() => {
      const existing = mockDb.userPhotos.find((p) => p.userId === userId);
      if (existing) Object.assign(existing, { content, mime, updatedBy: actorId, updatedAt: now });
      else mockDb.userPhotos.push({ userId, content, mime, updatedBy: actorId, updatedAt: now });
      audit(userId, actorId, "photo_changed", now);
    });
  },

  async remove({ userId, actorId }) {
    const now = new Date().toISOString();
    return atomically(() => {
      const i = mockDb.userPhotos.findIndex((p) => p.userId === userId);
      if (i < 0) return false;
      mockDb.userPhotos.splice(i, 1);
      audit(userId, actorId, "photo_removed", now);
      return true;
    });
  },
};
