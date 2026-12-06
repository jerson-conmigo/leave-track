import { MAX_PHOTO_BYTES, type PhotoMime } from "@/lib/photos/types";

/**
 * TASK-045 — the image type from the file's first bytes. The file name and the browser's MIME
 * type are ignored (both are the uploader's to choose). SVG and GIF are never accepted.
 */
export function detectPhotoMime(bytes: Uint8Array): PhotoMime | null {
  const at = (i: number, ...sig: number[]) => sig.every((b, k) => bytes[i + k] === b);
  if (at(0, 0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a)) return "image/png";
  if (at(0, 0xff, 0xd8, 0xff)) return "image/jpeg";
  // RIFF....WEBP
  if (at(0, 0x52, 0x49, 0x46, 0x46) && at(8, 0x57, 0x45, 0x42, 0x50)) return "image/webp";
  return null;
}

export const PHOTO_TYPE_MESSAGE = "Choose a PNG, JPEG or WebP image.";
export const PHOTO_SIZE_MESSAGE = "Choose an image of 512 KB or less.";

export function checkPhoto(
  bytes: Uint8Array,
): { ok: true; mime: PhotoMime } | { ok: false; message: string } {
  if (bytes.length === 0) return { ok: false, message: "Choose an image." };
  if (bytes.length > MAX_PHOTO_BYTES) return { ok: false, message: PHOTO_SIZE_MESSAGE };
  const mime = detectPhotoMime(bytes);
  return mime ? { ok: true, mime } : { ok: false, message: PHOTO_TYPE_MESSAGE };
}
