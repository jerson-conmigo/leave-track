import "server-only";
import { createClient } from "@supabase/supabase-js";
import { AppError } from "@/lib/api/errors";

/**
 * TASK-064 (ADR-LeaveTrack-E020) — the ONLY place the app reads SUPABASE_SERVICE_ROLE_KEY.
 *
 * Deleting another person's authenticator apps needs the provider's admin API. This module exports
 * exactly two functions and never the client, so nothing else can use the key for anything else.
 * It is imported only by lib/mfa/index.ts (pinned by tests/security-conventions.test.ts). Server
 * only: `server-only` makes a client-side import a build error.
 */

export const NOT_CONFIGURED_MESSAGE =
  "Resetting two-step verification isn't set up on this server. Ask the operator (npm run user:mfa-reset).";

function admin() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new AppError("CONFLICT", NOT_CONFIGURED_MESSAGE);
  return createClient(url, key, { auth: { autoRefreshToken: false, persistSession: false } });
}

/** Every authenticator-app factor of one provider identity. */
export async function listFactors(authUserId: string): Promise<{ id: string }[]> {
  const { data, error } = await admin().auth.admin.mfa.listFactors({ userId: authUserId });
  if (error) throw new Error(`listing factors refused (${error.code ?? error.status})`);
  return data.factors.map((f) => ({ id: f.id }));
}

/** Remove one factor of one provider identity. */
export async function deleteFactor(authUserId: string, factorId: string): Promise<void> {
  const { error } = await admin().auth.admin.mfa.deleteFactor({ userId: authUserId, id: factorId });
  if (error) throw new Error(`deleting a factor refused (${error.code ?? error.status})`);
}
