-- TASK-039 (US-18 AC1, backlog B24, ARCH open question on mid-year changes): effective-dated
-- accrual policies. leave_policies becomes leave_policy_versions — renamed IN PLACE so every
-- existing row (and its id) survives as the baseline version, in effect from 2000-01-01, which
-- resolves every past and future month exactly as before. From now on this table is the ONLY
-- source of accrual rates: readers resolve "the latest version whose effective_from <= month"
-- through public.policy_rates_at / policy_rate_at (lib/policies/rates.ts mirrors them).
--
-- Integrity, enforced here (not only in the app):
--   * append-only — the only permitted UPDATE is a one-time withdrawal of a version whose month
--     has not been accrued yet (a scheduled change entered by mistake);
--   * one live version per (user, type, month) — withdrawn versions don't count;
--   * a version may not take effect in a month that has already been accrued (no retroactive
--     changes): checked under the same per-month advisory lock the accrual job takes before it
--     claims a month, so a policy write and an accrual of that month can never interleave;
--   * tracked leave types only (the TASK-018 trigger, carried over by the rename).

-- (a) Rename the table and everything named after it.
alter table public.leave_policies rename to leave_policy_versions;
alter table public.leave_policy_versions
  rename constraint leave_policies_pkey to leave_policy_versions_pkey;
alter table public.leave_policy_versions
  rename constraint leave_policies_user_id_fkey to leave_policy_versions_user_id_fkey;
alter table public.leave_policy_versions
  rename constraint leave_policies_leave_type_id_fkey to leave_policy_versions_leave_type_id_fkey;
alter table public.leave_policy_versions
  rename constraint leave_policies_accrual_per_month_check
  to leave_policy_versions_accrual_per_month_check;
alter index public.leave_policies_leave_type_idx rename to leave_policy_versions_leave_type_idx;
alter trigger leave_policies_tracked_type on public.leave_policy_versions
  rename to leave_policy_versions_tracked_type;

-- (b) Versioning and audit columns. Existing rows become the 2000-01-01 baseline.
alter table public.leave_policy_versions drop constraint leave_policies_user_type_key;
alter table public.leave_policy_versions
  add column effective_from date not null default date '2000-01-01',
  -- NULL = a baseline row (this migration / the seed); every app write sets the HR actor.
  add column created_by     uuid references public.users (id) on delete restrict,
  add column created_at     timestamptz not null default now(),
  add column withdrawn_at   timestamptz,
  add column withdrawn_by   uuid references public.users (id) on delete restrict;
alter table public.leave_policy_versions alter column effective_from drop default;

alter table public.leave_policy_versions
  add constraint leave_policy_versions_month
    check (effective_from = date_trunc('month', effective_from)::date),
  add constraint leave_policy_versions_withdrawal_pair
    check ((withdrawn_at is null) = (withdrawn_by is null));

create unique index leave_policy_versions_user_type_month_key
  on public.leave_policy_versions (user_id, leave_type_id, effective_from)
  where withdrawn_at is null;
create index leave_policy_versions_user_idx on public.leave_policy_versions (user_id);
create index leave_policy_versions_created_by_idx on public.leave_policy_versions (created_by);
create index leave_policy_versions_withdrawn_by_idx on public.leave_policy_versions (withdrawn_by);

-- (c) No version may take effect in an already-accrued month. Same lock key as the accrual job.
create function public.policy_month_not_accrued(p_month date)
returns void
language plpgsql
as $$
begin
  perform pg_advisory_xact_lock(hashtext('accrual-month:' || p_month::text));
  if exists (select 1 from public.accrual_runs where period >= p_month) then
    raise exception 'Accrual has already run for % or later; choose the first day of a month that has not been accrued yet.',
      to_char(p_month, 'YYYY-MM')
      using errcode = 'check_violation', constraint = 'policy_effective_month_already_accrued';
  end if;
end;
$$;

create function public.leave_policy_versions_guard_insert()
returns trigger
language plpgsql
as $$
begin
  perform public.policy_month_not_accrued(new.effective_from);
  return new;
end;
$$;

create trigger leave_policy_versions_not_accrued
  before insert on public.leave_policy_versions
  for each row execute function public.leave_policy_versions_guard_insert();

-- (d) Append-only, except a one-time withdrawal of a version not yet accrued.
create function public.leave_policy_versions_append_only()
returns trigger
language plpgsql
as $$
begin
  if tg_op = 'UPDATE'
     and old.withdrawn_at is null and new.withdrawn_at is not null
     and (new.id, new.user_id, new.leave_type_id, new.accrual_per_month, new.effective_from,
          new.created_by, new.created_at)
         is not distinct from
         (old.id, old.user_id, old.leave_type_id, old.accrual_per_month, old.effective_from,
          old.created_by, old.created_at) then
    perform public.policy_month_not_accrued(old.effective_from);
    return new;
  end if;
  raise exception 'leave_policy_versions is append-only (% refused)', tg_op
    using errcode = 'restrict_violation', constraint = 'leave_policy_versions_append_only';
end;
$$;

create trigger leave_policy_versions_no_update_delete
  before update or delete on public.leave_policy_versions
  for each row execute function public.leave_policy_versions_append_only();
create trigger leave_policy_versions_no_truncate
  before truncate on public.leave_policy_versions
  for each statement execute function public.leave_policy_versions_append_only();

-- (e) The single rate resolver: the latest live version in effect for a month.
create function public.policy_rates_at(p_period date)
returns table (user_id uuid, leave_type_id uuid, accrual_per_month numeric)
language sql
stable
as $$
  select distinct on (v.user_id, v.leave_type_id) v.user_id, v.leave_type_id, v.accrual_per_month
    from public.leave_policy_versions v
   where v.effective_from <= p_period and v.withdrawn_at is null
   order by v.user_id, v.leave_type_id, v.effective_from desc
$$;

create function public.policy_rate_at(p_user uuid, p_type uuid, p_period date)
returns numeric
language sql
stable
as $$
  select r.accrual_per_month from public.policy_rates_at(p_period) r
   where r.user_id = p_user and r.leave_type_id = p_type
$$;

-- (f) The US-08 untrack guard named the old table.
create or replace function public.prevent_untracking_with_balances()
returns trigger
language plpgsql
as $$
begin
  if old.tracks_balance and not new.tracks_balance and (
       exists (select 1 from public.leave_balances where leave_type_id = new.id)
       or exists (select 1 from public.leave_policy_versions where leave_type_id = new.id)
     ) then
    raise exception 'Leave type % still has balances or policies; it cannot stop tracking balances (US-08).',
      new.id
      using errcode = 'check_violation', constraint = 'leave_type_has_balances';
  end if;
  return new;
end;
$$;
