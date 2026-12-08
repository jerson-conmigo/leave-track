import { currentPeriod, monthsToAccrue } from "@/lib/accrual/periods";
import type { AccrualStore, AccruedPeriod } from "@/lib/accrual/store";
import { type SqlClient, toNumber } from "@/lib/db/sql";

/**
 * AccrualStore over Postgres. Everything runs in ONE transaction and all day
 * arithmetic is `numeric` in SQL (exact). Concurrent or duplicate invocations are
 * safe: the unique accrual_runs.period makes a second claim of the same month wait
 * for the first transaction, then `do nothing` → that month is skipped.
 */
export function createPostgresAccrualStore(sql: SqlClient): AccrualStore {
  return {
    runAccrual({ now, trigger, maxCatchUpMonths }) {
      return sql.transaction(async (tx) => {
        const [last] = await tx.query<{ last: string | null }>(
          `select max(period)::text last from accrual_runs`,
        );
        const plan = monthsToAccrue(last?.last ?? null, currentPeriod(now), maxCatchUpMonths);
        if ("tooFarBehind" in plan) {
          return { status: "too_far_behind", monthsMissing: plan.tooFarBehind } as const;
        }

        const accrued: AccruedPeriod[] = [];
        for (const period of plan.periods) {
          // TASK-039: the per-month lock a policy write for this month also takes, so a rate
          // change and the accrual of that month can never interleave (DB guard + this lock).
          await tx.query(`select pg_advisory_xact_lock(hashtext('accrual-month:' || $1::text))`, [
            period,
          ]);
          // Claim the month (idempotency key). No row back → already accrued elsewhere.
          const [claim] = await tx.query<{ id: string }>(
            `insert into accrual_runs (period, trigger) values ($1::date, $2::text)
             on conflict (period) do nothing
             returning id`,
            [period, trigger],
          );
          if (!claim) continue;

          // TASK-029: credit every tracked policy AND write its ledger row in one statement —
          // delta = the amount added, balance_after = the balance the upsert produced, one row
          // per (period, user, type). Only reached after this transaction claimed the month, so a
          // duplicate or overlapping run writes neither balances nor ledger rows.
          // TASK-039: the rate IN EFFECT FOR THIS MONTH (public.policy_rates_at), not today's —
          // so each month of a catch-up resolves its own rate, and a later version never
          // touches an earlier month.
          await tx.query(
            `with p as (
               select r.user_id, r.leave_type_id, r.accrual_per_month
                 from public.policy_rates_at($1::date) r
                 join leave_types t on t.id = r.leave_type_id
                where t.tracks_balance and t.accrues and r.accrual_per_month > 0
             ), upserted as (
               insert into leave_balances (user_id, leave_type_id, balance, updated_at)
               select p.user_id, p.leave_type_id, p.accrual_per_month, now()
                 from p
               on conflict (user_id, leave_type_id)
               do update set balance = leave_balances.balance + excluded.balance, updated_at = now()
               returning user_id, leave_type_id, balance
             )
             insert into balance_ledger
               (user_id, leave_type_id, delta, balance_after, source, source_key)
             select u.user_id, u.leave_type_id, p.accrual_per_month, u.balance, 'accrual',
                    'accrual:' || $1::text || ':' || u.user_id || ':' || u.leave_type_id
               from upserted u
               join p on p.user_id = u.user_id and p.leave_type_id = u.leave_type_id`,
            [period],
          );

          // Audit fields computed in SQL (numeric sum; exact rate snapshot).
          const [stats] = await tx.query<{ users_accrued: number; days_accrued: string }>(
            `update accrual_runs r
                set users_accrued = s.users, days_accrued = s.days, rates = s.rates
               from (
                 select count(distinct p.user_id)::int users,
                        coalesce(sum(p.accrual_per_month), 0) days,
                        coalesce(jsonb_agg(jsonb_build_object(
                          'userId', p.user_id,
                          'leaveTypeId', p.leave_type_id,
                          'accrualPerMonth', p.accrual_per_month
                        ) order by p.user_id, p.leave_type_id), '[]'::jsonb) rates
                   from public.policy_rates_at($2::date) p
                   join leave_types t on t.id = p.leave_type_id
                  where t.tracks_balance and t.accrues and p.accrual_per_month > 0
               ) s
              where r.id = $1
             returning r.users_accrued, r.days_accrued::text`,
            [claim.id, period],
          );
          accrued.push({
            period,
            usersAccrued: stats?.users_accrued ?? 0,
            daysAccrued: toNumber(stats?.days_accrued ?? "0"),
          });
        }
        return { status: "accrued", accrued } as const;
      });
    },
  };
}
