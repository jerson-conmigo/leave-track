import { numbered } from "@/lib/data/numbered";
import type { SortOf } from "@/lib/pagination/offset";
import { type SqlClient, toIso } from "@/lib/db/sql";
import type { IdentityChangeStore } from "@/lib/identity-changes/store";
import type {
  IdentityChangeEventAction,
  IdentityChangeKind,
  IdentityChangeRequest,
  IdentityChangeStatus,
} from "@/lib/identity-changes/types";
import { writeNotificationTo } from "@/lib/notifications/postgres";

type Tx = SqlClient;
/** The users audit trigger reads these (transaction-local) — set first in every write. */
const asActor = (tx: Tx, actorId: string | null, reason: string | null = null) =>
  tx.query(
    `select set_config('leavetrack.actor_id', $1, true), set_config('leavetrack.reason', $2, true)`,
    [actorId ?? "", reason ?? ""],
  );

type Row = {
  id: string;
  user_id: string;
  kind: IdentityChangeKind;
  new_email: string | null;
  new_first_name: string | null;
  new_last_name: string | null;
  reason: string | null;
  status: IdentityChangeStatus;
  decided_by: string | null;
  decided_at: unknown;
  decision_reason: string | null;
  created_at: unknown;
};
const COLUMNS = `r.id, r.user_id, r.kind, r.new_email, r.new_first_name, r.new_last_name, r.reason,
  r.status, r.decided_by, r.decided_at, r.decision_reason, r.created_at`;
const toRequest = (r: Row): IdentityChangeRequest => ({
  id: r.id,
  userId: r.user_id,
  kind: r.kind,
  newEmail: r.new_email,
  newFirstName: r.new_first_name,
  newLastName: r.new_last_name,
  reason: r.reason,
  status: r.status,
  decidedBy: r.decided_by,
  decidedAt: r.decided_at == null ? null : toIso(r.decided_at),
  decisionReason: r.decision_reason,
  createdAt: toIso(r.created_at),
});
type ViewRow = Row & {
  employee_name: string;
  current_email: string;
  decided_by_name: string | null;
};
const VIEW = `select ${COLUMNS}, u.name employee_name, u.email current_email, d.name decided_by_name
  from identity_change_requests r
  join users u on u.id = r.user_id
  left join users d on d.id = r.decided_by`;
const toView = (r: ViewRow) => ({
  ...toRequest(r),
  employeeName: r.employee_name,
  currentEmail: r.current_email,
  decidedByName: r.decided_by_name,
});

const event = (
  tx: Tx,
  requestId: string,
  actorId: string | null,
  action: IdentityChangeEventAction,
  reason: string | null,
) =>
  tx.query(
    `insert into identity_change_events (request_id, actor_id, action, reason)
     values ($1, $2, $3, $4)`,
    [requestId, actorId, action, reason],
  );

const nameOf = async (tx: Tx, id: string) =>
  (await tx.query<{ name: string }>(`select name from users where id = $1`, [id]))[0]?.name ?? null;

/** Lock the request row (decisions on one request serialise). */
async function lockRequest(tx: Tx, id: string): Promise<IdentityChangeRequest | null> {
  const [row] = await tx.query<Row>(
    `select ${COLUMNS} from identity_change_requests r where r.id = $1 for update`,
    [id],
  );
  return row ? toRequest(row) : null;
}

type EventRow = {
  id: string;
  request_id: string;
  kind: IdentityChangeKind;
  employee_name: string;
  actor_name: string | null;
  action: IdentityChangeEventAction;
  reason: string | null;
  occurred_at: unknown;
};
const EVENT_COLUMNS = `e.id, e.request_id, r.kind, u.name employee_name, a.name actor_name,
  e.action, e.reason, e.occurred_at`;
const EVENT_FROM = `identity_change_events e
  join identity_change_requests r on r.id = e.request_id
  join users u on u.id = r.user_id
  left join users a on a.id = e.actor_id`;
const eventViewOf = (r: EventRow) => ({
  id: r.id,
  requestId: r.request_id,
  kind: r.kind,
  employeeName: r.employee_name,
  actorName: r.actor_name,
  action: r.action,
  reason: r.reason,
  occurredAt: toIso(r.occurred_at),
});

/** IdentityChangeStore over Postgres (TASK-045). */
export function createPostgresIdentityChangeStore(sql: SqlClient): IdentityChangeStore {
  return {
    async listMine(userId) {
      const rows = await sql.query<ViewRow>(
        `${VIEW} where r.user_id = $1 order by r.created_at desc`,
        [userId],
      );
      return rows.map(toView);
    },

    async listQueue() {
      const rows = await sql.query<ViewRow>(
        `${VIEW} where r.status in ('pending', 'approved') order by r.created_at`,
      );
      return rows.map(toView);
    },

    async get(id) {
      const [row] = await sql.query<Row>(
        `select ${COLUMNS} from identity_change_requests r where r.id = $1`,
        [id],
      );
      return row ? toRequest(row) : null;
    },

    async hasOtherHrAdmin(userId) {
      const [row] = await sql.query<{ ok: boolean }>(
        `select exists (select 1 from users
                         where role = 'hr_admin' and is_active and id <> $1) ok`,
        [userId],
      );
      return row!.ok;
    },

    async emailInUse(email, exceptUserId) {
      const [row] = await sql.query<{ taken: boolean }>(
        `select exists (select 1 from users where lower(email) = lower($1) and id <> $2) taken`,
        [email, exceptUserId],
      );
      return row!.taken;
    },

    create(input) {
      return sql.transaction(async (tx) => {
        await asActor(tx, input.userId);
        const [row] = await tx.query<Row>(
          `insert into identity_change_requests
             (user_id, kind, new_email, new_first_name, new_last_name, reason)
           values ($1, $2, $3, $4, $5, $6)
           returning ${COLUMNS.replaceAll("r.", "")}`,
          [
            input.userId,
            input.kind,
            input.newEmail,
            input.newFirstName,
            input.newLastName,
            input.reason,
          ],
        );
        const r = toRequest(row!);
        await event(tx, r.id, input.userId, "requested", input.reason);
        const hr = await tx.query<{ id: string }>(
          `select id from users where role = 'hr_admin' and is_active and id <> $1`,
          [input.userId],
        );
        await writeNotificationTo(
          tx,
          hr.map((h) => h.id),
          "identity_change.requested",
          {
            requestId: r.id,
            kind: r.kind,
            employeeId: r.userId,
            employeeName: (await nameOf(tx, r.userId)) ?? "Someone",
          },
          `identity_change:${r.id}:requested`,
        );
        return r;
      });
    },

    async cancel({ id, actorId }) {
      await sql.transaction(async (tx) => {
        await asActor(tx, actorId);
        await tx.query(`update identity_change_requests set status = 'cancelled' where id = $1`, [
          id,
        ]);
        await event(tx, id, actorId, "cancelled", null);
      });
    },

    approve({ id, actorId }) {
      return sql.transaction(async (tx) => {
        const r = await lockRequest(tx, id);
        if (!r)
          throw Object.assign(new Error("not found"), {
            code: "23001",
            constraint: "identity_change_requests_transition",
          });
        await asActor(tx, actorId, r.reason);
        const to = r.kind === "name" ? "applied" : "approved";
        await tx.query(
          `update identity_change_requests
              set status = $2, decided_by = $3, decided_at = now()
            where id = $1`,
          [id, to, actorId],
        );
        if (r.kind === "name") {
          await tx.query(`update users set first_name = $2, last_name = $3 where id = $1`, [
            r.userId,
            r.newFirstName,
            r.newLastName ?? "",
          ]);
        }
        await event(tx, id, actorId, to, null);
        await writeNotificationTo(
          tx,
          [r.userId],
          "identity_change.decided",
          {
            requestId: id,
            kind: r.kind,
            decision: to,
            decidedByName: (await nameOf(tx, actorId)) ?? "HR",
            reason: null,
          },
          `identity_change:${id}:${to}`,
        );
        return { ...r, status: to, decidedBy: actorId, decidedAt: new Date().toISOString() };
      });
    },

    async reject({ id, actorId, reason }) {
      await sql.transaction(async (tx) => {
        const r = await lockRequest(tx, id);
        if (!r)
          throw Object.assign(new Error("not found"), {
            code: "23001",
            constraint: "identity_change_requests_transition",
          });
        await asActor(tx, actorId);
        await tx.query(
          `update identity_change_requests
              set status = 'rejected', decided_by = $2, decided_at = now(), decision_reason = $3
            where id = $1`,
          [id, actorId, reason],
        );
        await event(tx, id, actorId, "rejected", reason);
        await writeNotificationTo(
          tx,
          [r.userId],
          "identity_change.decided",
          {
            requestId: id,
            kind: r.kind,
            decision: "rejected",
            decidedByName: (await nameOf(tx, actorId)) ?? "HR",
            reason,
          },
          `identity_change:${id}:rejected`,
        );
      });
    },

    async markConfirmationSent({ id, actorId }) {
      await sql.transaction(async (tx) => {
        await event(tx, id, actorId, "confirmation_sent", null);
      });
    },

    async expire(id) {
      await sql.transaction(async (tx) => {
        await asActor(tx, null);
        const r = await lockRequest(tx, id);
        if (!r || r.status !== "approved") return;
        await tx.query(`update identity_change_requests set status = 'expired' where id = $1`, [
          id,
        ]);
        await event(tx, id, null, "expired", null);
      });
    },

    confirmEmail({ userId, email }) {
      return sql.transaction(async (tx) => {
        const [row] = await tx.query<Row>(
          `select ${COLUMNS} from identity_change_requests r
            where r.user_id = $1 and r.kind = 'email' and r.status = 'approved'
              and lower(r.new_email) = lower($2)
            for update`,
          [userId, email],
        );
        if (!row) return false;
        await asActor(tx, userId);
        await tx.query(`update identity_change_requests set status = 'confirmed' where id = $1`, [
          row.id,
        ]);
        await tx.query(`update users set email = $2 where id = $1`, [userId, row.new_email]);
        await event(tx, row.id, userId, "confirmed", null);
        await writeNotificationTo(
          tx,
          [userId],
          "identity_change.applied",
          { kind: "email", byName: null, reason: null },
          `identity_change:${row.id}:confirmed`,
        );
        return true;
      });
    },

    async overrideName({ userId, firstName, lastName, reason, actorId }) {
      await sql.transaction(async (tx) => {
        await asActor(tx, actorId, reason);
        await tx.query(`update users set first_name = $2, last_name = $3 where id = $1`, [
          userId,
          firstName,
          lastName,
        ]);
        await writeNotificationTo(
          tx,
          [userId],
          "identity_change.applied",
          { kind: "name", byName: await nameOf(tx, actorId), reason },
          `name_override:${userId}:${Date.now()}`,
        );
      });
    },

    async listEvents(limit) {
      const rows = await sql.query<EventRow>(
        `select ${EVENT_COLUMNS} from ${EVENT_FROM} order by e.seq desc limit $1`,
        [limit],
      );
      return rows.map(eventViewOf);
    },

    async listEventsTable(request) {
      const page = await numbered<EventRow, SortOf<"identityEvents">>(sql, request, {
        select: EVENT_COLUMNS,
        from: EVENT_FROM,
        where: "true",
        params: [],
        ts: "e.occurred_at",
        id: "e.id",
        sorts: {
          when: "e.seq",
          person: "lower(u.name)",
          action: "e.action::text",
          by: "lower(a.name)",
        },
        tie: { person: "e.seq desc", action: "e.seq desc", by: "e.seq desc" },
      });
      return { ...page, items: page.items.map(eventViewOf) };
    },
  };
}
