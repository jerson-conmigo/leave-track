import type { NextRequest } from "next/server";
import { AppError } from "@/lib/api/errors";
import { ok } from "@/lib/api/response";
import { withErrorHandler } from "@/lib/api/with-error-handler";
import { getSession } from "@/lib/auth/session";
import { createUser, getUserAdminDeps, listUsersForAdmin } from "@/lib/users";

/**
 * /api/users — user administration (TASK-043, HR Admins only).
 * GET: every user (role, manager, active, linked) and the recent change history.
 * POST { name, email, role, managerId }: add a person (they sign in after an invite — D1).
 * 200 / 201 · 400 · 401 · 403 · 409 (email taken).
 */
export const GET = withErrorHandler(async () => {
  const session = await getSession();
  if (!session) throw new AppError("UNAUTHENTICATED", "Sign in to continue.");
  const result = await listUsersForAdmin(session, getUserAdminDeps());
  return ok(result, { headers: { "Cache-Control": "private, no-store" } });
});

export const POST = withErrorHandler(async (req: NextRequest) => {
  const session = await getSession();
  if (!session) throw new AppError("UNAUTHENTICATED", "Sign in to continue.");
  const body = await req.json().catch(() => null);
  const result = await createUser(session, body, getUserAdminDeps());
  return ok(result, { status: 201, headers: { "Cache-Control": "private, no-store" } });
});
