#!/usr/bin/env node
/**
 * Reset someone's two-step verification (TASK-046, ADR-LeaveTrack-E014).
 *
 *   npm run user:mfa-reset -- ana@example.com              # the LOCAL stack (from .env.local)
 *   npm run user:mfa-reset -- ana@example.com --remote     # a hosted project, deliberately
 *
 * For a person who lost every authenticator app (Supabase has no backup codes). Deleting another
 * person's factors needs the service-role key, which never enters the app (ADR-E004/E012), so —
 * like the invite — this is an operator CLI. It:
 *   1. finds the users row by email (case-insensitive) and refuses if there is none or it is not
 *      linked to a sign-in identity;
 *   2. deletes every authenticator app (TOTP factor) of THAT identity (users.auth_user_id);
 *   3. in one transaction: signs out every app session (users.sessions_valid_after), appends an
 *      'mfa_reset' audit row (actor null = an operator) and notifies the person in-app.
 * An HR Admin then sets up a new authenticator app at the next sign-in; anyone else may.
 *
 * Needs: DIRECT_URL or DATABASE_URL, NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY.
 * A non-local database or Supabase URL is refused unless --remote is passed (TASK-054).
 */
import { pathToFileURL } from "node:url";
import { createClient } from "@supabase/supabase-js";
import postgres from "postgres";
import { z } from "zod";
import { hostOf, isLocalUrl } from "./lib/local-only.mjs";

const Email = z.email().max(320);

/**
 * The reset over injected ports, so it can be tested without a network.
 *   findUser(email)           → { id, auth_user_id } | null
 *   listFactors(authUserId)   → [{ id }]   (every factor of that identity)
 *   deleteFactor(authUserId, factorId)     (throws on provider errors)
 *   recordReset(userId)       → audit + notification + sign-out, one transaction
 */
export async function resetMfa(rawEmail, { findUser, listFactors, deleteFactor, recordReset }) {
  const parsed = Email.safeParse(typeof rawEmail === "string" ? rawEmail.trim() : rawEmail);
  if (!parsed.success) return { ok: false, reason: "invalid-email" };

  const user = await findUser(parsed.data);
  if (!user) return { ok: false, reason: "no-such-user" };
  if (!user.auth_user_id) return { ok: false, reason: "not-linked" };

  const factors = await listFactors(user.auth_user_id);
  for (const f of factors) await deleteFactor(user.auth_user_id, f.id);
  await recordReset(user.id);
  return { ok: true, userId: user.id, removed: factors.length };
}

const MESSAGES = {
  "invalid-email": "That is not a valid email address.",
  "no-such-user": "No LeaveTrack user has that email.",
  "not-linked": "That user has no sign-in yet (invite pending): nothing to reset.",
};

async function main() {
  const args = process.argv.slice(2);
  const remote = args.includes("--remote");
  const [email, ...extra] = args.filter((a) => a !== "--remote");
  const fail = (msg) => {
    process.stderr.write(`mfa-reset: ${msg}\n`);
    process.exit(1);
  };
  if (!email || extra.length > 0) fail("usage: npm run user:mfa-reset -- <email> [--remote]");

  const dbUrl = process.env.DIRECT_URL || process.env.DATABASE_URL;
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const missing = Object.entries({
    "DIRECT_URL or DATABASE_URL": dbUrl,
    NEXT_PUBLIC_SUPABASE_URL: supabaseUrl,
    SUPABASE_SERVICE_ROLE_KEY: serviceKey,
  })
    .filter(([, v]) => !v)
    .map(([k]) => k);
  if (missing.length > 0) fail(`missing ${missing.join(", ")}`);

  const nonLocal = [
    ["database URL", dbUrl],
    ["NEXT_PUBLIC_SUPABASE_URL", supabaseUrl],
  ].filter(([, url]) => !isLocalUrl(url));
  if (nonLocal.length > 0 && !remote) {
    fail(
      `${nonLocal.map(([n, u]) => `${n} (${hostOf(u)})`).join(" and ")} is not the local stack. ` +
        "Nothing was changed. To reset on a hosted project on purpose, add --remote.",
    );
  }
  if (nonLocal.length > 0) {
    process.stdout.write(
      `mfa-reset: --remote: targeting ${nonLocal.map(([, u]) => hostOf(u)).join(" / ")}\n`,
    );
  }

  const sql = postgres(dbUrl, { max: 1, prepare: false });
  const admin = createClient(supabaseUrl, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
  try {
    const result = await resetMfa(email, {
      async findUser(e) {
        const rows = await sql`select id, auth_user_id from users where lower(email) = lower(${e})`;
        return rows[0] ?? null;
      },
      async listFactors(authUserId) {
        const { data, error } = await admin.auth.admin.mfa.listFactors({ userId: authUserId });
        if (error) throw new Error(`listing factors refused (${error.code ?? error.status})`);
        return data.factors;
      },
      async deleteFactor(authUserId, factorId) {
        const { error } = await admin.auth.admin.mfa.deleteFactor({
          userId: authUserId,
          id: factorId,
        });
        if (error) throw new Error(`deleting a factor refused (${error.code ?? error.status})`);
      },
      async recordReset(userId) {
        await sql.begin(async (tx) => {
          await tx`update users set sessions_valid_after = now() where id = ${userId}`;
          await tx`insert into user_admin_events (user_id, actor_id, action)
                   values (${userId}, null, 'mfa_reset')`;
          const payload = JSON.stringify({ change: "reset" });
          await tx`
            with n as (
              insert into notifications (recipient_id, type, payload)
              values (${userId}, 'security.mfa_changed', ${payload}::text::jsonb)
              returning id, recipient_id, payload
            )
            insert into notification_outbox (notification_id, recipient_id, idempotency_key, payload)
            select id, recipient_id, ${`mfa:reset:${userId}:${Date.now()}`} || ':' || recipient_id, payload
              from n`;
        });
      },
    });
    if (!result.ok) fail(MESSAGES[result.reason]);
    process.stdout.write(
      `mfa-reset: removed ${result.removed} authenticator app(s) of user ${result.userId}; ` +
        "their sessions were signed out.\n",
    );
  } catch (error) {
    fail(error instanceof Error ? error.message : String(error));
  } finally {
    await sql.end({ timeout: 5 });
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main();
