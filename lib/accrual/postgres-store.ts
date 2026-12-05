import { currentPeriod, monthsToAccrue } from "@/lib/accrual/periods";
import type { AccrualStore, AccruedPeriod } from "@/lib/accrual/store";
import { sumDays } from "@/lib/data/decimal";
import { type SqlClient, toNumber } from "@/lib/db/sql";

/**
 * TASK-035 (ADR-LeaveTrack-E006 §4): apply every unapplied recovery due by `period` —
 * `period <= claimed month`, so a row written by an accept that landed after its month was
 * already claimed is picked up at the next claim instead of being skipped. One row at a
 * time (two resolutions for the same balance each get their own ledger row and
 * balance_after); the row lock plus the unique ledger source_key make each deduction
 * exactly-once. The amount is the stored schedule amount, never the current accrual rate.
 */
async function applyRecoveries(tx: SqlClient, period: string): Promise<number[]> {
  const due = await tx.query<{
    id: string;
    resolution_id: string;
    period: string;
    amount: string;
    user_id: string;
    leave_type_id: string;
  }>(
    `select r.id, r.resolution_id, r.period::text period, r.amount::text amount,
            res.user_id, res.leave_type_id
       from balance_recoveries r
       join balance_resolutions res on res.id = r.resolution_id
       join leave_types t on t.id = res.leave_type_id
      where r.applied_at is null and r.period <= $1::date and t.tracks_balance
      order by r.period, r.resolution_id
        for update of r`,
    [period],
  );
  const amounts: number[] = [];
  for (const r of due) {
    const [row] = await tx.query<{ balance: string }>(
      `with upserted as (
         insert into leave_balances (user_id, leave_type_id, balance, updated_at)
         select $1, $2, 0 - $3::numeric, now() from leave_types t where t.id = $2 and t.tracks_balance
         on conflict (user_id, leave_type_id)
         do update set balance = leave_balances.balance - $3::numeric, updated_at = now()
         returning user_id, leave_type_id, balance
       )
       insert into balance_ledger (user_id, leave_type_id, delta, balance_after, source, source_key)
       select user_id, leave_type_id, 0 - $3::numeric, balance, 'recovery',
              'recovery:' || $4::text || ':' || $5::text
         from upserted
       returning balance_after::text balance`,
      [r.user_id, r.leave_type_id, r.amount, r.resolution_id, r.period],
    );
    if (!row) throw new Error(`recovery ${r.id}: balance not written (untracked type?)`);
    await tx.query(`update balance_recoveries set applied_at = now() where id = $1`, [r.id]);
    await tx.query(
      `insert into balance_resolution_events
         (resolution_id, action, actor_id, balance_before, balance_after, details)
       values ($1, 'recovery_applied', null, $2::numeric + $3::numeric, $2::numeric, $4::jsonb)`,
      [
        r.resolution_id,
        row.balance,
        r.amount,
        JSON.stringify({ period: r.period, amount: toNumber(r.amount), accrualPeriod: period }),
      ],
    );
    amounts.push(toNumber(r.amount));
  }
  return amounts;
}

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

          // TASK-035: after this month's credit, in the same transaction (AC4).
          const recovered = await applyRecoveries(tx, period);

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
            recoveriesApplied: recovered.length,
            daysRecovered: sumDays(recovered),
          });
        }
        return { status: "accrued", accrued } as const;
      });
    },
  };
}
