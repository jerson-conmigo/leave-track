import { AppError } from "@/lib/api/errors";
import type { Session } from "@/lib/auth/session";
import { logger } from "@/lib/logger";
import type { PhotoStore } from "@/lib/photos/store";
import type { StoredPhoto } from "@/lib/photos/types";
import { checkPhoto } from "@/lib/photos/validation";

/**
 * TASK-045 (AC5) — profile photos: your own, or anyone's if you're an HR Admin. No approval.
 * The type is detected from the content (PNG / JPEG / WebP), at most 512 KB. Audited by the
 * database; HR's changes to someone else's photo notify them.
 */
export type PhotoDeps = { store: PhotoStore; userExists: (id: string) => Promise<boolean> };
type Actor = Pick<Session, "userId" | "role">;

function requireSelfOrHr(session: Actor, userId: string) {
  if (session.userId !== userId && session.role !== "hr_admin") {
    throw new AppError("FORBIDDEN", "You can only change your own photo.");
  }
}

export async function uploadPhoto(
  session: Actor,
  userId: string,
  bytes: Uint8Array,
  { store, userExists }: PhotoDeps,
): Promise<void> {
  requireSelfOrHr(session, userId);
  if (!(await userExists(userId))) throw new AppError("NOT_FOUND", "That user doesn't exist.");
  const checked = checkPhoto(bytes);
  if (!checked.ok) throw new AppError("VALIDATION_ERROR", checked.message);
  await store.put({ userId, content: bytes, mime: checked.mime, actorId: session.userId });
  logger.info({ userId, actorId: session.userId }, "profile photo changed");
}

export async function removePhoto(
  session: Actor,
  userId: string,
  { store }: PhotoDeps,
): Promise<void> {
  requireSelfOrHr(session, userId);
  if (!(await store.remove({ userId, actorId: session.userId }))) {
    throw new AppError("NOT_FOUND", "There's no photo to remove.");
  }
  logger.info({ userId, actorId: session.userId }, "profile photo removed");
}

/** Any signed-in person may see a colleague's photo (names are visible to them already). */
export async function getPhoto(
  _session: Pick<Session, "userId">,
  userId: string,
  { store }: PhotoDeps,
): Promise<StoredPhoto> {
  const photo = await store.get(userId);
  if (!photo) throw new AppError("NOT_FOUND", "No photo.");
  return photo;
}
