-- TASK-043 — User administration by HR Admins (US-19, ADR-LeaveTrack-E012).
--
-- (1) users.is_active (no hard delete — every FK is ON DELETE RESTRICT). A deactivated user
--     can't sign in (the app refuses it) and decides nothing: can_decide requires an ACTIVE
--     decider. Their own pending requests stay decidable by their approver (D4).
-- (2) Guards the database enforces (AC2), whoever writes:
--       users_last_hr_admin        the last ACTIVE HR Admin can't be demoted or deactivated;
--       users_manager_cycle        no chain of managers may lead back to the user;
--       users_manager_active       a manager must be active;
--       users_manager_has_reports  a user with active reports can't be deactivated until they
--                                  are moved (the service moves them in the same transaction).
--     Self-demotion needs the actor, so the service refuses it (403).
--     The HR and hierarchy checks take advisory locks, so two concurrent changes can't both
--     pass (e.g. two HR Admins demoting each other, or A→B and B→A at once).
-- (3) user_admin_events (append-only) — written by a trigger on users, so a change made in SQL
--     is audited too (AC4). The actor is the transaction-local setting leavetrack.actor_id,
--     set by the service; null = the system (migrations, seed, raw SQL).
--
-- Routing stays dynamic (ADR-E005): approvals follow manager_id at decision time, so moving a
-- deactivated manager's reports moves their pending approvals with them (AC3).

-- ── (1) Active flag and the active-decider rule ──────────────────────────────
alter table public.users add column is_active boolean not null default true;

create or replace function public.can_decide(actor uuid, requester uuid)
returns boolean
language sql
stable
as $$
  select exists (
    select 1
      from public.users r
      join public.users a on a.id = actor
     where r.id = requester
       and a.id <> r.id
       and a.is_active -- TASK-043: a deactivated user decides nothing
       and (
         r.manager_id = a.id
         or (r.role = 'hr_admin' and r.manager_id is null and a.role = 'hr_admin')
       )
  )
$$;

-- ── (2) Guards ───────────────────────────────────────────────────────────────
create function public.users_admin_guard()
returns trigger
language plpgsql
as $$
begin
  -- The last active HR Admin stays.
  if tg_op = 'UPDATE' and old.role = 'hr_admin' and old.is_active
     and (new.role <> 'hr_admin' or not new.is_active) then
    perform pg_advisory_xact_lock(hashtext('users:hr-admins'));
    if not exists (
      select 1 from public.users u
       where u.id <> new.id and u.role = 'hr_admin' and u.is_active
    ) then
      raise exception 'There must be at least one active HR Admin.'
        using errcode = 'check_violation', constraint = 'users_last_hr_admin';
    end if;
  end if;

  -- A manager must be active, and the chain of managers must not lead back to the user.
  -- (Being one's own manager is refused by the existing check users_not_own_manager.)
  if new.manager_id is not null and new.manager_id <> new.id
     and (tg_op = 'INSERT' or new.manager_id is distinct from old.manager_id) then
    perform pg_advisory_xact_lock(hashtext('users:hierarchy'));
    if not exists (select 1 from public.users m where m.id = new.manager_id and m.is_active) then
      raise exception 'The manager must be an active user.'
        using errcode = 'check_violation', constraint = 'users_manager_active';
    end if;
    if exists (
      with recursive chain(id, depth) as (
        select new.manager_id, 1
        union all
        select u.manager_id, c.depth + 1
          from public.users u
          join chain c on u.id = c.id
         where u.manager_id is not null and c.depth < 1000
      )
      select 1 from chain where id = new.id
    ) then
      raise exception 'That manager would create a cycle of managers.'
        using errcode = 'check_violation', constraint = 'users_manager_cycle';
    end if;
  end if;

  -- Deactivating someone who still manages active people: move them first.
  if tg_op = 'UPDATE' and old.is_active and not new.is_active then
    perform pg_advisory_xact_lock(hashtext('users:hierarchy'));
    if exists (
      select 1 from public.users r where r.manager_id = new.id and r.is_active and r.id <> new.id
    ) then
      raise exception 'Move this person''s reports to another manager first.'
        using errcode = 'check_violation', constraint = 'users_manager_has_reports';
    end if;
  end if;
  return new;
end;
$$;

create trigger users_admin_guard
  before insert or update of role, is_active, manager_id on public.users
  for each row execute function public.users_admin_guard();

-- ── (3) Audit ────────────────────────────────────────────────────────────────
create table public.user_admin_events (
  id          uuid primary key default gen_random_uuid(),
  seq         bigint generated always as identity unique,
  user_id     uuid not null references public.users (id) on delete restrict,
  actor_id    uuid references public.users (id) on delete restrict, -- null = the system
  action      text not null,
  old_value   jsonb,
  new_value   jsonb,
  occurred_at timestamptz not null default now(),
  constraint user_admin_events_action_valid check (
    action in ('created', 'role_changed', 'manager_changed', 'deactivated', 'reactivated'))
);
create index user_admin_events_user_idx on public.user_admin_events (user_id);
create index user_admin_events_actor_idx on public.user_admin_events (actor_id);
alter table public.user_admin_events enable row level security;

create function public.user_admin_events_append_only()
returns trigger
language plpgsql
as $$
begin
  raise exception 'user_admin_events is append-only (% refused)', tg_op
    using errcode = 'restrict_violation', constraint = 'user_admin_events_append_only';
end;
$$;
create trigger user_admin_events_no_update_delete
  before update or delete on public.user_admin_events
  for each row execute function public.user_admin_events_append_only();
create trigger user_admin_events_no_truncate
  before truncate on public.user_admin_events
  for each statement execute function public.user_admin_events_append_only();

create function public.users_admin_audit()
returns trigger
language plpgsql
as $$
declare
  actor uuid := nullif(current_setting('leavetrack.actor_id', true), '')::uuid;
begin
  if tg_op = 'INSERT' then
    insert into public.user_admin_events (user_id, actor_id, action, new_value)
    values (new.id, actor, 'created',
            jsonb_build_object('role', new.role, 'managerId', new.manager_id,
                               'isActive', new.is_active));
    return null;
  end if;
  if new.role is distinct from old.role then
    insert into public.user_admin_events (user_id, actor_id, action, old_value, new_value)
    values (new.id, actor, 'role_changed', to_jsonb(old.role::text), to_jsonb(new.role::text));
  end if;
  if new.manager_id is distinct from old.manager_id then
    insert into public.user_admin_events (user_id, actor_id, action, old_value, new_value)
    values (new.id, actor, 'manager_changed', to_jsonb(old.manager_id), to_jsonb(new.manager_id));
  end if;
  if new.is_active is distinct from old.is_active then
    insert into public.user_admin_events (user_id, actor_id, action, old_value, new_value)
    values (new.id, actor, case when new.is_active then 'reactivated' else 'deactivated' end,
            to_jsonb(old.is_active), to_jsonb(new.is_active));
  end if;
  return null;
end;
$$;
create trigger users_admin_audit
  after insert or update of role, is_active, manager_id on public.users
  for each row execute function public.users_admin_audit();
