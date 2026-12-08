import type { SqlClient } from "@/lib/db/sql";
import { MFA_AUDIT_ACTION, type MfaAuditStore, type MfaTargetStore } from "@/lib/mfa/store";
import { writeNotificationTo } from "@/lib/notifications/postgres";

/** MfaAuditStore over Postgres (TASK-046): the audit row and the notification commit together. */
export function createPostgresMfaAuditStore(sql: SqlClient): MfaAuditStore {
  return {
    async record({ userId, actorId, change }) {
      await sql.transaction(async (tx) => {
        if (change === "reset") {
          // Signs the person out of every app session; same transaction as the audit row (AC2).
          await tx.query(`update users set sessions_valid_after = now() where id = $1`, [userId]);
        }
        await tx.query(
          `insert into user_admin_events (user_id, actor_id, action) values ($1, $2, $3)`,
          [userId, actorId, MFA_AUDIT_ACTION[change]],
        );
        await writeNotificationTo(
          tx,
          [userId],
          "security.mfa_changed",
          { change },
          `mfa:${change}:${userId}:${crypto.randomUUID()}`, // unique even for two changes in one tick
        );
      });
    },
  };
}

/** MfaTargetStore over Postgres (TASK-064). */
export function createPostgresMfaTargetStore(sql: SqlClient): MfaTargetStore {
  return {
    async findTarget(userId) {
      const rows = await sql.query<{ id: string; auth_user_id: string | null }>(
        `select id, auth_user_id from users where id = $1`,
        [userId],
      );
      const row = rows[0];
      return row ? { id: row.id, authUserId: row.auth_user_id } : null;
    },
  };
}
