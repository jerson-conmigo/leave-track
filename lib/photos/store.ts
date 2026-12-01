import type { PhotoMime, StoredPhoto } from "@/lib/photos/types";

/**
 * Persistence port for profile photos (TASK-045). Writes set leavetrack.actor_id so the
 * user_photos audit trigger records who changed or removed it; HR's changes to someone else's
 * photo also notify them.
 */
export interface PhotoStore {
  get(userId: string): Promise<StoredPhoto | null>;
  /** Which of these people have a photo (for avatars without loading the bytes). */
  withPhotos(userIds: readonly string[]): Promise<Map<string, string>>;
  put(input: {
    userId: string;
    content: Uint8Array;
    mime: PhotoMime;
    actorId: string;
  }): Promise<void>;
  /** False when there was no photo. */
  remove(input: { userId: string; actorId: string }): Promise<boolean>;
}
