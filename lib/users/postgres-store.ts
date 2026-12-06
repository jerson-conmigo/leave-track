import { displayName } from "@/lib/data/names";
import { numbered } from "@/lib/data/numbered";
import type { Role, User } from "@/lib/data/types";
import { type SqlClient, toIso } from "@/lib/db/sql";
import type { SortOf } from "@/lib/pagination/offset";
import type { UserAdminStore } from "@/lib/users/store";
import type { UserAdminAction } from "@/lib/users/types";

type Tx = SqlClient;
/** The audit trigger reads this (transaction-local) — set first in every write. */
const asActor = (tx: Tx, actorId: string) =>
  tx.query(`select set_config('leavetrack.actor_id', $1, true)`, [actorId]);

type Row = {
  id: string;
  name: string;
  email: string;
  role: Role;
  manager_id: string | null;
  is_active: boolean;
  first_name: string;
  last_name: string;
};
const toUser = (r: Row): User => ({
  id: r.id,
  name: r.name,
  email: r.email,
  role: r.role,
  managerId: r.manager_id,
  isActive: r.is_active,
  firstName: r.first_name,
  lastName: r.last_name,
});

type UserRow = Row & { manager_name: string | null; active_reports: number; linked: boolean };
const USER_COLUMNS = `u.id, u.name, u.email, u.role::text role, u.manager_id, u.is_active,
  u.first_name, u.last_name, m.name manager_name,
  (select count(*)::int from users r where r.manager_id = u.id and r.is_active) active_reports,
  u.auth_user_id is not null linked`;
const USER_FROM = `users u left join users m on m.id = u.manager_id`;
const userViewOf = (r: UserRow) => ({
  ...toUser(r),
  managerName: r.manager_name,
  activeReports: r.active_reports,
  linked: r.linked,
});

type EventRow = {
  id: string;
  user_id: string;
  user_name: string;
  actor_id: string | null;
  actor_name: string | null;
  action: UserAdminAction;
  old_value: unknown;
  new_value: unknown;
  reason: string | null;
  occurred_at: unknown;
};
const EVENT_COLUMNS = `e.id, e.user_id, u.name user_name, e.actor_id, a.name actor_name, e.action,
  e.old_value, e.new_value, e.reason, e.occurred_at`;
const EVENT_FROM = `user_admin_events e
  join users u on u.id = e.user_id
  left join users a on a.id = e.actor_id`;
const eventViewOf = (r: EventRow) => ({
  id: r.id,
  userId: r.user_id,
  userName: r.user_name,
  actorId: r.actor_id,
  actorName: r.actor_name,
  action: r.action,
  oldValue: r.old_value,
  newValue: r.new_value,
  reason: r.reason,
  occurredAt: toIso(r.occurred_at),
});

/** `%` and `_` in a searched name are ordinary characters. */
const contains = (q: string) => `%${q.replace(/[\\%_]/g, "\\$&")}%`;

/** UserAdminStore over Postgres (TASK-043). */
export function createPostgresUserAdminStore(sql: SqlClient): UserAdminStore {
  return {
    async listUsers() {
      const rows = await sql.query<UserRow>(
        `select ${USER_COLUMNS} from ${USER_FROM} order by u.is_active desc, u.name`,
      );
      return rows.map(userViewOf);
    },

    async listUsersTable({ q }, request) {
      const page = await numbered<UserRow, SortOf<"users">>(sql, request, {
        select: USER_COLUMNS,
        from: USER_FROM,
        where: `($1::text is null or u.name ilike $1::text)`,
        params: [q ? contains(q) : null],
        ts: "u.created_at",
        id: "u.id",
        sorts: {
          status: "(not u.is_active)",
          name: "lower(u.name)",
          role: "u.role::text",
          manager: "lower(m.name)",
        },
        tie: { status: "lower(u.name)", role: "lower(u.name)", manager: "lower(u.name)" },
      });
      return { ...page, items: page.items.map(userViewOf) };
    },

    async listEventsTable(request) {
      const page = await numbered<EventRow, SortOf<"userEvents">>(sql, request, {
        select: EVENT_COLUMNS,
        from: EVENT_FROM,
        where: "true",
        params: [],
        ts: "e.occurred_at",
        id: "e.id",
        // `seq` is the order the changes were written in.
        sorts: { when: "e.seq", person: "lower(u.name)", by: "lower(a.name)" },
        tie: { person: "e.seq desc", by: "e.seq desc" },
      });
      return { ...page, items: page.items.map(eventViewOf) };
    },

    async getUser(id) {
      const [row] = await sql.query<Row>(
        `select id, name, email, role::text role, manager_id, is_active, first_name, last_name
           from users where id = $1`,
        [id],
      );
      return row ? toUser(row) : null;
    },

    create({ firstName, lastName, email, role, managerId, actorId }) {
      return sql.transaction(async (tx) => {
        await asActor(tx, actorId);
        const [row] = await tx.query<Row>(
          `insert into users (name, first_name, last_name, email, role, manager_id)
           values ($1, $5, $6, $2, ($3::text)::public.user_role, $4)
           returning id, name, email, role::text role, manager_id, is_active, first_name, last_name`,
          [displayName(firstName, lastName), email, role, managerId, firstName, lastName],
        );
        return toUser(row!);
      });
    },

    async update({ id, role, managerId, actorId }) {
      await sql.transaction(async (tx) => {
        await asActor(tx, actorId);
        if (role !== undefined) {
          await tx.query(`update users set role = ($2::text)::public.user_role where id = $1`, [
            id,
            role,
          ]);
        }
        if (managerId !== undefined) {
          await tx.query(`update users set manager_id = $2 where id = $1`, [id, managerId]);
        }
      });
    },

    async deactivate({ id, reassignTo, actorId }) {
      await sql.transaction(async (tx) => {
        await asActor(tx, actorId);
        if (reassignTo) {
          // The person taking over keeps their place: if they reported to the leaver, they now
          // report to the leaver's own manager (never to themselves).
          await tx.query(
            `update users set manager_id = (select manager_id from users where id = $1)
              where id = $2 and manager_id = $1`,
            [id, reassignTo],
          );
          await tx.query(
            `update users set manager_id = $2
              where manager_id = $1 and is_active and id <> $1 and id <> $2`,
            [id, reassignTo],
          );
        }
        await tx.query(`update users set is_active = false where id = $1`, [id]);
      });
    },

    async reactivate({ id, actorId }) {
      await sql.transaction(async (tx) => {
        await asActor(tx, actorId);
        await tx.query(`update users set is_active = true where id = $1`, [id]);
      });
    },

    async listEvents(limit) {
      const rows = await sql.query<EventRow>(
        `select ${EVENT_COLUMNS} from ${EVENT_FROM} order by e.seq desc limit $1`,
        [limit],
      );
      return rows.map(eventViewOf);
    },
  };
}
