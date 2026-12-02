import type { SqlClient } from "@/lib/db/sql";
import { MFA_AUDIT_ACTION, type MfaAuditStore } from "@/lib/mfa/store";
import { writeNotificationTo } from "@/lib/notifications/postgres";

/** MfaAuditStore over Postgres (TASK-046): the audit row and the notification commit together. */
export function createPostgresMfaAuditStore(sql: SqlClient): MfaAuditStore {
  return {
    async record({ userId, actorId, change }) {
      await sql.transaction(async (tx) => {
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
