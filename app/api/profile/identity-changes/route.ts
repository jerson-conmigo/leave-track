import type { NextRequest } from "next/server";
import { AppError } from "@/lib/api/errors";
import { ok } from "@/lib/api/response";
import { withErrorHandler } from "@/lib/api/with-error-handler";
import { getSession } from "@/lib/auth/session";
import { repository } from "@/lib/data/repositories";
import {
  getIdentityChangeDeps,
  listMyIdentityChanges,
  requestIdentityChange,
} from "@/lib/identity-changes";

const NO_STORE = { headers: { "Cache-Control": "private, no-store" } };

/**
 * /api/profile/identity-changes — your own email / name change requests (TASK-045).
 *  GET  your requests, newest first · 200 · 401
 *  POST { kind: "email", newEmail } | { kind: "name", firstName, lastName, reason }
 *       · 201 · 400 · 401 · 409 (already open, address in use)
 */
export const GET = withErrorHandler(async () => {
  const session = await getSession();
  if (!session) throw new AppError("UNAUTHENTICATED", "Sign in to continue.");
  return ok({ requests: await listMyIdentityChanges(session, getIdentityChangeDeps()) }, NO_STORE);
});

export const POST = withErrorHandler(async (req: NextRequest) => {
  const session = await getSession();
  if (!session) throw new AppError("UNAUTHENTICATED", "Sign in to continue.");
  const me = await repository.getUserById(session.userId);
  if (!me) throw new AppError("UNAUTHENTICATED", "Sign in to continue.");
  const body = await req.json().catch(() => null);
  const request = await requestIdentityChange(session, me, body, getIdentityChangeDeps());
  return ok({ request }, { status: 201, ...NO_STORE });
});
