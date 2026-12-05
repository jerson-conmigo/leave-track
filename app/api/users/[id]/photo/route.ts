import type { NextRequest } from "next/server";
import { AppError } from "@/lib/api/errors";
import { ok } from "@/lib/api/response";
import { withErrorHandler } from "@/lib/api/with-error-handler";
import { getSession } from "@/lib/auth/session";
import { getPhoto, getPhotoDeps, removePhoto, uploadPhoto } from "@/lib/photos";
import { MAX_PHOTO_BYTES } from "@/lib/photos/types";
import { PHOTO_SIZE_MESSAGE } from "@/lib/photos/validation";

/**
 * /api/users/:id/photo — profile photos (TASK-045, AC5). Signed-in people only.
 *  GET    the image (Content-Type from the stored, content-detected type; nosniff; private cache)
 *         · 200 · 304 · 401 · 404
 *  PUT    multipart/form-data with `file` — your own, or anyone's if HR · 200 · 400 · 401 · 403 · 404
 *  DELETE your own, or anyone's if HR · 200 · 401 · 403 · 404
 */
type Ctx = RouteContext<"/api/users/[id]/photo">;
const NO_STORE = { headers: { "Cache-Control": "private, no-store" } };

async function requireSession() {
  const session = await getSession();
  if (!session) throw new AppError("UNAUTHENTICATED", "Sign in to continue.");
  return session;
}

export const GET = withErrorHandler(async (req: NextRequest, ctx: Ctx) => {
  const session = await requireSession();
  const { id } = await ctx.params;
  const photo = await getPhoto(session, id, getPhotoDeps());
  const etag = `"${Date.parse(photo.updatedAt).toString(36)}"`;
  const headers = {
    "Content-Type": photo.mime,
    "X-Content-Type-Options": "nosniff",
    "Content-Disposition": "inline",
    "Cache-Control": "private, max-age=300",
    ETag: etag,
  };
  if (req.headers.get("if-none-match") === etag)
    return new Response(null, { status: 304, headers });
  return new Response(photo.content as BodyInit, { status: 200, headers });
});

export const PUT = withErrorHandler(async (req: NextRequest, ctx: Ctx) => {
  const session = await requireSession();
  const { id } = await ctx.params;
  const form = await req.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof Blob)) throw new AppError("VALIDATION_ERROR", "Choose an image.");
  if (file.size > MAX_PHOTO_BYTES) throw new AppError("VALIDATION_ERROR", PHOTO_SIZE_MESSAGE);
  await uploadPhoto(session, id, new Uint8Array(await file.arrayBuffer()), getPhotoDeps());
  return ok({ ok: true }, NO_STORE);
});

export const DELETE = withErrorHandler(async (_req: NextRequest, ctx: Ctx) => {
  const session = await requireSession();
  const { id } = await ctx.params;
  await removePhoto(session, id, getPhotoDeps());
  return ok({ ok: true }, NO_STORE);
});
