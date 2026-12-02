import type { SqlClient } from "@/lib/db/sql";
import { toNumber } from "@/lib/db/sql";
import type { AnalyticsStore } from "@/lib/analytics/store";
import type { AnalyticsLeaveType, AnalyticsRaw } from "@/lib/analytics/types";

/**
 * The people a view covers, derived from $1 (the actor), $2 (the scope) and $3 (an optional
 * person) ONLY.
 *  - `allowed_all`: everyone the actor may see in that scope — empty when the actor isn't entitled
 *    to it. Deactivated people stay in historical figures.
 *  - `allowed`: `allowed_all`, narrowed to the chosen person IF that person is in it; a person
 *    outside the scope is ignored (the filter can only narrow, never widen or probe).
 */
export const ALLOWED_PEOPLE = `
  allowed_all as (
    select u.id
      from users u
     where ($2::text = 'me' and u.id = $1::uuid and u.is_active)
        or ($2::text = 'team' and u.manager_id = $1::uuid
            and exists (select 1 from users a
                         where a.id = $1::uuid and a.is_active
                           and a.role in ('manager', 'hr_admin')))
        or ($2::text = 'org'
            and exists (select 1 from users a
                         where a.id = $1::uuid and a.is_active and a.role = 'hr_admin'))
  ),
  allowed as (
    select a.id
      from allowed_all a
     where $3::uuid is null
        or a.id = $3::uuid
        or not exists (select 1 from allowed_all x where x.id = $3::uuid)
  )`;

/** AnalyticsStore over Postgres (TASK-048). Every figure is summed in SQL from balance_ledger. */
export function createPostgresAnalyticsStore(sql: SqlClient): AnalyticsStore {
  return {
    async get({ actorId, scope, year, personId = null }) {
      const who = [actorId, scope, personId] as const;

      const members = await sql.query<{ id: string; name: string }>(
        `with ${ALLOWED_PEOPLE}
         select u.id, u.name
           from users u join allowed_all a on a.id = u.id
          order by lower(u.name), u.id`,
        who,
      );
      if (members.length === 0) {
        return {
          people: 0,
          members: [],
          types: [],
          firstYear: null,
          lastYear: null,
          usage: [],
          balance: [],
        };
      }
      const [people] = await sql.query<{ n: number }>(
        `with ${ALLOWED_PEOPLE} select count(*)::int as n from allowed`,
        who,
      );

      const types = await sql.query<{ id: string; name: AnalyticsLeaveType["name"] }>(
        `with ${ALLOWED_PEOPLE}
         select t.id, t.name::text as name
           from leave_types t
          where exists (select 1 from balance_ledger l join allowed a on a.id = l.user_id
                         where l.leave_type_id = t.id)
          order by t.name`,
        who,
      );

      const [years] = await sql.query<{ first_year: number | null; last_year: number | null }>(
        `with ${ALLOWED_PEOPLE}
         select min(y)::int as first_year, max(y)::int as last_year
           from (
             select extract(year from l.occurred_at at time zone 'UTC') as y
               from balance_ledger l join allowed a on a.id = l.user_id
             union all
             select extract(year from r.start_date)
               from balance_ledger l
               join allowed a on a.id = l.user_id
               join leave_requests r on r.id = l.leave_request_id
           ) years`,
        who,
      );

      // Leave taken: approvals net of cancellations (a cancellation credits the days back), per
      // person, by the month the leave STARTS — a request's rows always land in the same month.
      const usage = await sql.query<{
        user_id: string;
        type_id: string;
        month: string;
        days: string;
      }>(
        `with ${ALLOWED_PEOPLE}
         select l.user_id,
                l.leave_type_id as type_id,
                to_char(r.start_date, 'YYYY-MM') as month,
                (0 - sum(l.delta))::text as days
           from balance_ledger l
           join allowed a on a.id = l.user_id
           join leave_requests r on r.id = l.leave_request_id
          where l.source in ('approval', 'cancellation')
            and extract(year from r.start_date) = $4::int
          group by l.user_id, l.leave_type_id, to_char(r.start_date, 'YYYY-MM')`,
        [...who, year],
      );

      // Balance at the end of each month: the opening row's delta IS the opening balance, so the
      // sum of deltas up to the cutoff is the ledger's balance — independent of row order.
      const balance = await sql.query<{ type_id: string; month: string; balance: string }>(
        `with ${ALLOWED_PEOPLE},
         months as (
           select to_char(make_date($4::int, m, 1), 'YYYY-MM') as month,
                  ((make_date($4::int, m, 1) + interval '1 month') at time zone 'UTC') as cutoff
             from generate_series(1, 12) m
         )
         select l.leave_type_id as type_id, mo.month, sum(l.delta)::text as balance
           from months mo
           join balance_ledger l on l.occurred_at < mo.cutoff
           join allowed a on a.id = l.user_id
          group by l.leave_type_id, mo.month`,
        [...who, year],
      );

      return {
        people: people?.n ?? 0,
        members: members.map((m) => ({ id: m.id, name: m.name })),
        types: types.map((t) => ({ id: t.id, name: t.name })),
        firstYear: years?.first_year ?? null,
        lastYear: years?.last_year ?? null,
        usage: usage.map((r) => ({
          userId: r.user_id,
          typeId: r.type_id,
          month: r.month,
          days: toNumber(r.days),
        })),
        balance: balance.map((r) => ({
          typeId: r.type_id,
          month: r.month,
          balance: toNumber(r.balance),
        })),
      } satisfies AnalyticsRaw;
    },
  };
}
