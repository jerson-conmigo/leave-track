-- TASK-084 — over-balance days become unpaid automatically; the HR resolution feature is removed
-- (ADR-LeaveTrack-E022, which supersedes the resolution and recovery parts of E006).
--
-- (1) leave_requests.unpaid_days — the part of a request that the balance did not cover. Fixed at
--     submission (like `days`): the paid part (days − unpaid_days) is what a pending request holds
--     back and what an approval deducts, so a tracked balance never has to go below zero.
-- (2) A balance can never be negative: any leftover negative balance is first brought to 0 with a
--     ledger row (source 'conversion', the same outcome an expired resolution proposal had), then
--     leave_balances gets a CHECK.
-- (3) The resolution tables, functions and setting are dropped. Past ledger rows (sources
--     'recovery' / 'conversion') and the setting change history stay: both are append-only.
--
-- Development data may be reset (the app is not live); this migration still keeps what can be kept.

-- ── (1) Unpaid days on a request ─────────────────────────────────────────────
alter table public.leave_requests
  add column unpaid_days numeric(6, 2) not null default 0;
alter table public.leave_requests add constraint leave_requests_unpaid_days_range
  check (unpaid_days >= 0 and unpaid_days <= days);

-- Pending requests that already exist hold back only what the balance covers (oldest first), so
-- no pending request can later fail to find its days. Approved / rejected rows stay as they were.
with pending as (
  select r.id, r.user_id, r.leave_type_id, r.days,
         coalesce(b.balance, 0) balance,
         coalesce(sum(r.days) over (
           partition by r.user_id, r.leave_type_id
           order by r.created_at, r.id
           rows between unbounded preceding and 1 preceding), 0) before_me
    from public.leave_requests r
    join public.leave_types t on t.id = r.leave_type_id and t.tracks_balance and t.accrues
    left join public.leave_balances b
      on b.user_id = r.user_id and b.leave_type_id = r.leave_type_id
   where r.status = 'pending' and not r.is_deleted
)
update public.leave_requests r
   set unpaid_days = least(p.days, greatest(p.days - greatest(p.balance - p.before_me, 0), 0))
  from pending p
 where p.id = r.id;

create function public.leave_requests_unpaid_immutable()
returns trigger
language plpgsql
as $$
begin
  -- The submission transaction sets it once, right after inserting the row, naming the request.
  if new.unpaid_days is distinct from old.unpaid_days
     and coalesce(current_setting('leavetrack.unpaid_init', true), '') <> old.id::text then
    raise exception 'A request''s unpaid days are fixed at submission (TASK-084).'
      using errcode = 'check_violation', constraint = 'leave_requests_unpaid_days_fixed';
  end if;
  return new;
end;
$$;
create trigger leave_requests_unpaid_fixed
  before update of unpaid_days on public.leave_requests
  for each row execute function public.leave_requests_unpaid_immutable();

-- ── (2) No negative balance ──────────────────────────────────────────────────
with negative as (
  select user_id, leave_type_id, balance
    from public.leave_balances
   where balance < 0
), ledger as (
  insert into public.balance_ledger
    (user_id, leave_type_id, delta, balance_after, source, source_key, actor_id)
  select user_id, leave_type_id, 0 - balance, 0, 'conversion',
         'auto_unpaid:' || user_id || ':' || leave_type_id, null
    from negative
  returning user_id, leave_type_id
)
update public.leave_balances b
   set balance = 0, updated_at = now()
  from negative n
 where n.user_id = b.user_id and n.leave_type_id = b.leave_type_id;

alter table public.leave_balances add constraint leave_balances_non_negative
  check (balance >= 0);

-- ── (3) The resolution feature ───────────────────────────────────────────────
-- Notifications about it go first (the type check below no longer allows them).
delete from public.notification_outbox
 where notification_id in (select id from public.notifications where type like 'resolution.%');
delete from public.notifications where type like 'resolution.%';

alter table public.notifications drop constraint notifications_type_valid;
alter table public.notifications add constraint notifications_type_valid
  check (type in ('request.submitted', 'request.decided', 'request.cancelled',
                  'request.reminder', 'accrual.missed', 'work_request.submitted',
                  'work_request.decided', 'work_request.conflict_exception',
                  'identity_change.requested', 'identity_change.decided',
                  'identity_change.applied', 'security.mfa_changed'));

drop table public.balance_resolution_events;
drop table public.balance_recoveries;
drop table public.balance_resolutions;
drop function public.balance_resolution_events_append_only();

-- The setting is gone; its row and the change it records stay in the setting history.
delete from public.app_settings where key = 'resolution_response_days';
