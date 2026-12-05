/** TASK-045 — profile photos: PNG, JPEG or WebP, at most 512 KB, detected by content. */
export const PHOTO_MIMES = ["image/png", "image/jpeg", "image/webp"] as const;
export type PhotoMime = (typeof PHOTO_MIMES)[number];
export const MAX_PHOTO_BYTES = 512 * 1024;

export type StoredPhoto = { content: Uint8Array; mime: PhotoMime; updatedAt: string };
