import { type SqlClient, toIso } from "@/lib/db/sql";
import { writeNotificationTo } from "@/lib/notifications/postgres";
import type { PhotoStore } from "@/lib/photos/store";
import type { PhotoMime } from "@/lib/photos/types";

const asActor = (tx: SqlClient, actorId: string) =>
  tx.query(`select set_config('leavetrack.actor_id', $1, true)`, [actorId]);

/** HR changed someone else's photo: tell them (the trigger already audited it). */
async function notifyIfOther(
  tx: SqlClient,
  userId: string,
  actorId: string,
  kind: "photo" | "photo_removed",
) {
  if (userId === actorId) return;
  const [actor] = await tx.query<{ name: string }>(`select name from users where id = $1`, [
    actorId,
  ]);
  await writeNotificationTo(
    tx,
    [userId],
    "identity_change.applied",
    { kind, byName: actor?.name ?? null, reason: null },
    `${kind}:${userId}:${Date.now()}`,
  );
}

/** PhotoStore over Postgres (TASK-045). */
export function createPostgresPhotoStore(sql: SqlClient): PhotoStore {
  return {
    async get(userId) {
      const [row] = await sql.query<{ content: Uint8Array; mime: PhotoMime; updated_at: unknown }>(
        `select content, mime, updated_at from user_photos where user_id = $1`,
        [userId],
      );
      return row
        ? { content: new Uint8Array(row.content), mime: row.mime, updatedAt: toIso(row.updated_at) }
        : null;
    },

    async withPhotos(userIds) {
      if (userIds.length === 0) return new Map();
      const rows = await sql.query<{ user_id: string; updated_at: unknown }>(
        `select user_id, updated_at from user_photos where user_id = any($1::uuid[])`,
        [userIds],
      );
      return new Map(rows.map((r) => [r.user_id, toIso(r.updated_at)]));
    },

    async put({ userId, content, mime, actorId }) {
      await sql.transaction(async (tx) => {
        await asActor(tx, actorId);
        await tx.query(
          `insert into user_photos (user_id, content, mime, updated_by)
           values ($1, $2, $3, $4)
           on conflict (user_id) do update
             set content = excluded.content, mime = excluded.mime,
                 updated_by = excluded.updated_by, updated_at = now()`,
          // A Buffer, so the postgres driver sends it as bytea (not a JSON array of numbers).
          [userId, Buffer.from(content), mime, actorId],
        );
        await notifyIfOther(tx, userId, actorId, "photo");
      });
    },

    remove({ userId, actorId }) {
      return sql.transaction(async (tx) => {
        await asActor(tx, actorId);
        const rows = await tx.query<{ user_id: string }>(
          `delete from user_photos where user_id = $1 returning user_id`,
          [userId],
        );
        if (rows.length === 0) return false;
        await notifyIfOther(tx, userId, actorId, "photo_removed");
        return true;
      });
    },
  };
}
