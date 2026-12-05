-- TASK-045 — Identity changes with HR approval, profile photos (US-20, ADR-LeaveTrack-E013).
--
-- (1) users.first_name / last_name. users.name stays the display name every reader uses, kept
--     equal to first + ' ' + last by a trigger; an insert that only gives `name` (the seed, old
--     callers) is split (the last word is the last name).
-- (2) identity_change_requests — a person asks to change their sign-in email or their name; HR
--     approves or rejects (never their own); an email change only takes effect once the new
--     address is confirmed through Supabase Auth (status `confirmed`), a name change when HR
--     approves it (`applied`). Approved email requests expire after 7 days (checked when read).
--     identity_change_events is the append-only history.
-- (3) user_photos — a small profile photo per person (PNG / JPEG / WebP, ≤ 512 KB), in its own
--     table so reading users never loads image bytes.
-- (4) Audit: user_admin_events gains a reason and records name, email and photo changes too
--     (actor = leavetrack.actor_id, reason = leavetrack.reason — both transaction-local, set by
--     the services; null = the system).
-- (5) New in-app notification types.

-- ── (1) First and last name ──────────────────────────────────────────────────
alter table public.users add column first_name text;
alter table public.users add column last_name text;
update public.users
   set first_name = case when position(' ' in trim(name)) = 0 then trim(name)
                         else regexp_replace(trim(name), '\s+\S+$', '') end,
       last_name  = case when position(' ' in trim(name)) = 0 then ''
                         else regexp_replace(trim(name), '^.*\s', '') end;
alter table public.users alter column first_name set not null;
alter table public.users alter column last_name set not null;
alter table public.users add constraint users_first_name_present
  check (char_length(trim(first_name)) between 1 and 100);
alter table public.users add constraint users_last_name_length
  check (char_length(last_name) <= 100);

create function public.users_display_name()
returns trigger
language plpgsql
as $$
begin
  if tg_op = 'INSERT' and new.first_name is null and new.last_name is null then
    new.first_name := case when position(' ' in trim(new.name)) = 0 then trim(new.name)
                           else regexp_replace(trim(new.name), '\s+\S+$', '') end;
    new.last_name  := case when position(' ' in trim(new.name)) = 0 then ''
                           else regexp_replace(trim(new.name), '^.*\s', '') end;
  elsif tg_op = 'UPDATE' and new.name is distinct from old.name
        and new.first_name is not distinct from old.first_name
        and new.last_name is not distinct from old.last_name then
    -- Only `name` was changed (an old caller): split it.
    new.first_name := case when position(' ' in trim(new.name)) = 0 then trim(new.name)
                           else regexp_replace(trim(new.name), '\s+\S+$', '') end;
    new.last_name  := case when position(' ' in trim(new.name)) = 0 then ''
                           else regexp_replace(trim(new.name), '^.*\s', '') end;
  end if;
  new.name := trim(trim(new.first_name) || ' ' || trim(coalesce(new.last_name, '')));
  return new;
end;
$$;
create trigger users_display_name
  before insert or update of name, first_name, last_name on public.users
  for each row execute function public.users_display_name();

-- ── (2) Identity change requests ─────────────────────────────────────────────
create table public.identity_change_requests (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid not null references public.users (id) on delete restrict,
  kind            text not null,
  new_email       text,
  new_first_name  text,
  new_last_name   text,
  reason          text,
  status          text not null default 'pending',
  decided_by      uuid references public.users (id) on delete restrict,
  decided_at      timestamptz,
  decision_reason text,
  created_at      timestamptz not null default now(),
  constraint identity_change_requests_kind_valid check (kind in ('email', 'name')),
  constraint identity_change_requests_status_valid check (
    status in ('pending', 'approved', 'rejected', 'cancelled', 'confirmed', 'applied', 'expired')),
  constraint identity_change_requests_payload check (
    (kind = 'email' and new_email is not null and new_first_name is null and new_last_name is null)
    or (kind = 'name' and new_email is null and new_first_name is not null
        and char_length(trim(new_first_name)) between 1 and 100
        and new_last_name is not null and char_length(new_last_name) <= 100)),
  constraint identity_change_requests_name_reason check (
    kind <> 'name' or char_length(trim(coalesce(reason, ''))) between 3 and 500),
  constraint identity_change_requests_not_own check (decided_by is null or decided_by <> user_id),
  constraint identity_change_requests_reject_reason check (
    status <> 'rejected' or char_length(trim(coalesce(decision_reason, ''))) >= 3),
  constraint identity_change_requests_decided check (
    status in ('pending', 'cancelled', 'expired') or (decided_by is not null and decided_at is not null))
);
-- One open (pending or approved) request per person and kind.
create unique index identity_change_requests_one_open
  on public.identity_change_requests (user_id, kind) where status in ('pending', 'approved');
create index identity_change_requests_decided_by_idx
  on public.identity_change_requests (decided_by);
create index identity_change_requests_status_idx on public.identity_change_requests (status);
alter table public.identity_change_requests enable row level security;

-- Status moves forward only; the request's own facts never change.
create function public.identity_change_requests_transition()
returns trigger
language plpgsql
as $$
begin
  if tg_op = 'UPDATE'
     and (new.id, new.user_id, new.kind, new.new_email, new.new_first_name, new.new_last_name,
          new.reason, new.created_at)
         is not distinct from
         (old.id, old.user_id, old.kind, old.new_email, old.new_first_name, old.new_last_name,
          old.reason, old.created_at)
     and (
       (old.status = 'pending' and new.status in ('approved', 'rejected', 'cancelled', 'applied'))
       or (old.status = 'approved' and old.kind = 'email'
           and new.status in ('confirmed', 'expired', 'cancelled'))
     ) then
    return new;
  end if;
  raise exception 'identity_change_requests: % → % refused', old.status, new.status
    using errcode = 'restrict_violation', constraint = 'identity_change_requests_transition';
end;
$$;
create trigger identity_change_requests_transition
  before update or delete on public.identity_change_requests
  for each row execute function public.identity_change_requests_transition();

create table public.identity_change_events (
  id          uuid primary key default gen_random_uuid(),
  seq         bigint generated always as identity unique,
  request_id  uuid not null references public.identity_change_requests (id) on delete restrict,
  actor_id    uuid references public.users (id) on delete restrict,
  action      text not null,
  reason      text,
  occurred_at timestamptz not null default now(),
  constraint identity_change_events_action_valid check (
    action in ('requested', 'approved', 'rejected', 'cancelled', 'confirmation_sent',
               'confirmed', 'applied', 'expired'))
);
create index identity_change_events_request_idx on public.identity_change_events (request_id);
create index identity_change_events_actor_idx on public.identity_change_events (actor_id);
alter table public.identity_change_events enable row level security;

create function public.identity_change_events_append_only()
returns trigger
language plpgsql
as $$
begin
  raise exception 'identity_change_events is append-only (% refused)', tg_op
    using errcode = 'restrict_violation', constraint = 'identity_change_events_append_only';
end;
$$;
create trigger identity_change_events_no_update_delete
  before update or delete on public.identity_change_events
  for each row execute function public.identity_change_events_append_only();
create trigger identity_change_events_no_truncate
  before truncate on public.identity_change_events
  for each statement execute function public.identity_change_events_append_only();

-- ── (3) Profile photos ───────────────────────────────────────────────────────
create table public.user_photos (
  user_id    uuid primary key references public.users (id) on delete restrict,
  content    bytea not null,
  mime       text not null,
  updated_by uuid references public.users (id) on delete restrict,
  updated_at timestamptz not null default now(),
  constraint user_photos_mime_valid check (mime in ('image/png', 'image/jpeg', 'image/webp')),
  constraint user_photos_size check (octet_length(content) between 1 and 524288)
);
create index user_photos_updated_by_idx on public.user_photos (updated_by);
alter table public.user_photos enable row level security;

-- ── (4) Audit: reasons, and name / email / photo changes ─────────────────────
alter table public.user_admin_events add column reason text;
alter table public.user_admin_events drop constraint user_admin_events_action_valid;
alter table public.user_admin_events add constraint user_admin_events_action_valid check (
  action in ('created', 'role_changed', 'manager_changed', 'deactivated', 'reactivated',
             'name_changed', 'email_changed', 'photo_changed', 'photo_removed'));

create or replace function public.users_admin_audit()
returns trigger
language plpgsql
as $$
declare
  actor uuid := nullif(current_setting('leavetrack.actor_id', true), '')::uuid;
  why text := nullif(current_setting('leavetrack.reason', true), '');
begin
  if tg_op = 'INSERT' then
    insert into public.user_admin_events (user_id, actor_id, action, new_value, reason)
    values (new.id, actor, 'created',
            jsonb_build_object('role', new.role, 'managerId', new.manager_id,
                               'isActive', new.is_active), why);
    return null;
  end if;
  if new.role is distinct from old.role then
    insert into public.user_admin_events (user_id, actor_id, action, old_value, new_value, reason)
    values (new.id, actor, 'role_changed', to_jsonb(old.role::text), to_jsonb(new.role::text), why);
  end if;
  if new.manager_id is distinct from old.manager_id then
    insert into public.user_admin_events (user_id, actor_id, action, old_value, new_value, reason)
    values (new.id, actor, 'manager_changed', to_jsonb(old.manager_id), to_jsonb(new.manager_id), why);
  end if;
  if new.is_active is distinct from old.is_active then
    insert into public.user_admin_events (user_id, actor_id, action, old_value, new_value, reason)
    values (new.id, actor, case when new.is_active then 'reactivated' else 'deactivated' end,
            to_jsonb(old.is_active), to_jsonb(new.is_active), why);
  end if;
  if new.name is distinct from old.name then
    insert into public.user_admin_events (user_id, actor_id, action, old_value, new_value, reason)
    values (new.id, actor, 'name_changed', to_jsonb(old.name), to_jsonb(new.name), why);
  end if;
  if new.email is distinct from old.email then
    insert into public.user_admin_events (user_id, actor_id, action, old_value, new_value, reason)
    values (new.id, actor, 'email_changed', to_jsonb(old.email), to_jsonb(new.email), why);
  end if;
  return null;
end;
$$;
drop trigger users_admin_audit on public.users;
create trigger users_admin_audit
  -- first_name / last_name too: `update of name` doesn't fire when only they are SET (the
  -- display name is derived by a BEFORE trigger, not named in the statement).
  after insert or update of role, is_active, manager_id, name, first_name, last_name, email
  on public.users
  for each row execute function public.users_admin_audit();

create function public.user_photos_audit()
returns trigger
language plpgsql
as $$
declare
  actor uuid := nullif(current_setting('leavetrack.actor_id', true), '')::uuid;
begin
  insert into public.user_admin_events (user_id, actor_id, action)
  values (case when tg_op = 'DELETE' then old.user_id else new.user_id end, actor,
          case when tg_op = 'DELETE' then 'photo_removed' else 'photo_changed' end);
  return null;
end;
$$;
create trigger user_photos_audit
  after insert or update or delete on public.user_photos
  for each row execute function public.user_photos_audit();

-- ── (5) Notifications ────────────────────────────────────────────────────────
alter table public.notifications drop constraint notifications_type_valid;
alter table public.notifications add constraint notifications_type_valid
  check (type in ('request.submitted', 'request.decided', 'request.cancelled', 'resolution.proposed',
                  'resolution.accepted', 'resolution.declined', 'resolution.finalized',
                  'resolution.expired', 'request.reminder', 'resolution.reminder',
                  'accrual.missed', 'work_request.submitted', 'work_request.decided',
                  'work_request.conflict_exception', 'identity_change.requested',
                  'identity_change.decided', 'identity_change.applied'));
