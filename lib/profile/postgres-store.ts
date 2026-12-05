import type { SqlClient } from "@/lib/db/sql";
import type { ProfileStore } from "@/lib/profile/store";

export function createPostgresProfileStore(sql: SqlClient): ProfileStore {
  return {
    async revokeOtherSessions(userId, at) {
      await sql.query(`update users set sessions_valid_after = $2 where id = $1`, [
        userId,
        at.toISOString(),
      ]);
    },
  };
}
