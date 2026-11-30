import type { SqlClient } from "@/lib/db/sql";
import {
  ACCRUAL_DUE_BY_DAY,
  APPROVAL_NUDGE_AFTER_DAYS,
  nudgeClock,
  type NudgeStore,
  RESOLUTION_NUDGE_WITHIN_HOURS,
} from "@/lib/notifications/nudges";

/**
 * TASK-037 — NudgeStore over Postgres. ONE transaction per run; each category is ONE statement
 * that inserts the notifications `ON CONFLICT (dedupe_key) DO NOTHING` and writes the outbox row
 * (and, for resolutions, the `reminder_sent` event) only for rows it actually inserted — so a
 * reminder, its outbox row and its event exist together or not at all, exactly once per key.
 * Recipients come from public.can_decide at run time (the current approver, TASK-026).
 */
export function createPostgresNudgeStore(sql: SqlClient): NudgeStore {
  return {
    runNudges({ now, day, period }) {
      return sql.transaction(async (tx) => {
        const approvals = await tx.query<{ id: string }>(
          `with due as (
             select r.id request_id, u.id requester_id, u.name requester_name, t.name type_name,
                    r.start_date, r.end_date, a.id approver_id,
                    floor(extract(epoch from ($1::timestamptz - r.created_at)) / 86400)::int pending_days
               from leave_requests r
               join users u on u.id = r.user_id
               join leave_types t on t.id = r.leave_type_id
               join users a on public.can_decide(a.id, r.user_id)
              where r.status = 'pending' and not r.is_deleted
                and r.created_at < $1::timestamptz - make_interval(days => $3::int)
           ), n as (
             insert into notifications (recipient_id, type, payload, dedupe_key, created_at)
             select approver_id, 'request.reminder',
                    jsonb_build_object(
                      'requestId', request_id, 'requesterId', requester_id,
                      'requesterName', requester_name, 'leaveType', type_name,
                      'startDate', start_date::text, 'endDate', end_date::text,
                      'days', end_date - start_date + 1, 'pendingDays', pending_days),
                    'request.reminder:' || request_id || ':' || approver_id || ':' || $2::text,
                    $1::timestamptz
               from due
             on conflict (dedupe_key) do nothing
             returning id, recipient_id, payload, dedupe_key
           )
           insert into notification_outbox (notification_id, recipient_id, idempotency_key, payload)
           select id, recipient_id, dedupe_key, payload from n
           returning id`,
          [now, day, APPROVAL_NUDGE_AFTER_DAYS],
        );

        const resolutions = await tx.query<{ id: string }>(
          `with due as (
             select r.id, r.user_id, t.name type_name, r.deficit_at_proposal, r.respond_by
               from balance_resolutions r
               join leave_types t on t.id = r.leave_type_id
              where r.status = 'proposed'
                and r.respond_by > $1::timestamptz
                and r.respond_by <= $1::timestamptz + make_interval(hours => $2::int)
           ), n as (
             insert into notifications (recipient_id, type, payload, dedupe_key, created_at)
             select user_id, 'resolution.reminder',
                    jsonb_build_object(
                      'resolutionId', id, 'leaveType', type_name, 'deficit', deficit_at_proposal,
                      'respondBy', to_char(respond_by at time zone 'utc', 'YYYY-MM-DD"T"HH24:MI:SS"Z"')),
                    'resolution.reminder:' || id,
                    $1::timestamptz
               from due
             on conflict (dedupe_key) do nothing
             returning id, recipient_id, payload, dedupe_key
           ), o as (
             insert into notification_outbox (notification_id, recipient_id, idempotency_key, payload)
             select id, recipient_id, dedupe_key, payload from n
             returning notification_id
           )
           insert into balance_resolution_events (resolution_id, action, actor_id, details)
           select (n.payload->>'resolutionId')::uuid, 'reminder_sent', null,
                  jsonb_build_object('notificationId', n.id, 'respondBy', n.payload->>'respondBy')
             from n
             join o on o.notification_id = n.id
           returning id`,
          [now, RESOLUTION_NUDGE_WITHIN_HOURS],
        );

        let accrualAlerts = 0;
        if (nudgeClock(now).dayOfMonth >= ACCRUAL_DUE_BY_DAY) {
          const alerts = await tx.query<{ id: string }>(
            `with missing as (
               select (select max(period)::text from accrual_runs) last_period
                where not exists (select 1 from accrual_runs where period = $1::date)
             ), n as (
               insert into notifications (recipient_id, type, payload, dedupe_key, created_at)
               select h.id, 'accrual.missed',
                      jsonb_build_object('period', $1::text, 'lastPeriod', m.last_period),
                      -- once per HR Admin per UTC month (not per day)
                      'accrual.missed:' || left($1::text, 7) || ':' || h.id,
                      $2::timestamptz
                 from missing m
                 cross join users h
                where h.role = 'hr_admin'
               on conflict (dedupe_key) do nothing
               returning id, recipient_id, payload, dedupe_key
             )
             insert into notification_outbox (notification_id, recipient_id, idempotency_key, payload)
             select id, recipient_id, dedupe_key, payload from n
             returning id`,
            [period, now],
          );
          accrualAlerts = alerts.length;
        }

        return {
          approvalReminders: approvals.length,
          resolutionReminders: resolutions.length,
          accrualAlerts,
        };
      });
    },
  };
}
