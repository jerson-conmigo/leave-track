-- TASK-040 — HR settings (US-18, ADR-LeaveTrack-E011).
--
-- (1) Every change to app_settings is AUDITED by the database (AC2): an append-only
--     app_setting_changes row per insert / value change / delete, attributed to the row's
--     updated_by (null = the system: migrations, seed). A change made in raw SQL — e.g. the
--     documented CTO setup — is audited too.
-- (2) Two new keys, range-checked like the existing ones (AC1); neither is seeded, so a missing
--     key means today's default (idle timeout: SESSION_IDLE_TIMEOUT_MINUTES, default 30;
--     maximum request length: 90 calendar days). A value HR sets must say who set it.
--       session_idle_timeout_minutes  whole number 5–480 — copied into the session token at
--                                     sign-in, so it applies to NEW sessions only;
--       max_request_days              whole number 1–365 — checked at INSERT (and on a change
--                                     of dates) only, so existing requests stay valid.
--     resolution_response_days (1–14) and cto_hours_per_day (1–24, HR-confirmed) keep their
--     checks; respond_by is stored per proposal, so open proposals keep their deadline (AC3).
-- (3) The maximum request length moves from a table-wide CHECK to an insert-time trigger that
--     reads max_request_days (default 90) and raises the SAME constraint name
--     (leave_requests_max_length). The stored day count may now reach 365 (the largest
--     allowed maximum) instead of 90.

-- ── (1) Settings history ─────────────────────────────────────────────────────
create table public.app_setting_changes (
  id         uuid primary key default gen_random_uuid(),
  key        text not null,
  old_value  jsonb,
  new_value  jsonb,
  changed_by uuid references public.users (id) on delete restrict, -- null = the system
  changed_at timestamptz not null default now()
);
create index app_setting_changes_changed_at_idx on public.app_setting_changes (changed_at desc);
create index app_setting_changes_changed_by_idx on public.app_setting_changes (changed_by);
alter table public.app_setting_changes enable row level security;

create function public.app_setting_changes_append_only()
returns trigger
language plpgsql
as $$
begin
  raise exception 'app_setting_changes is append-only (% refused)', tg_op
    using errcode = 'restrict_violation', constraint = 'app_setting_changes_append_only';
end;
$$;
create trigger app_setting_changes_no_update_delete
  before update or delete on public.app_setting_changes
  for each row execute function public.app_setting_changes_append_only();
create trigger app_setting_changes_no_truncate
  before truncate on public.app_setting_changes
  for each statement execute function public.app_setting_changes_append_only();

create function public.app_settings_audit()
returns trigger
language plpgsql
as $$
begin
  if tg_op = 'INSERT' then
    insert into public.app_setting_changes (key, old_value, new_value, changed_by)
    values (new.key, null, new.value, new.updated_by);
  elsif tg_op = 'UPDATE' then
    insert into public.app_setting_changes (key, old_value, new_value, changed_by)
    values (new.key, old.value, new.value, new.updated_by);
  else
    insert into public.app_setting_changes (key, old_value, new_value, changed_by)
    values (old.key, old.value, null, null);
  end if;
  return null;
end;
$$;
create trigger app_settings_audit_insert
  after insert on public.app_settings
  for each row execute function public.app_settings_audit();
create trigger app_settings_audit_update
  after update on public.app_settings
  for each row when (old.value is distinct from new.value)
  execute function public.app_settings_audit();
create trigger app_settings_audit_delete
  after delete on public.app_settings
  for each row execute function public.app_settings_audit();

-- ── (2) The new keys ─────────────────────────────────────────────────────────
alter table public.app_settings add constraint app_settings_session_idle_timeout_minutes_range
  check (
    key <> 'session_idle_timeout_minutes'
    or (jsonb_typeof(value) = 'number' and (value)::numeric = trunc((value)::numeric)
        and (value)::numeric between 5 and 480)
  );
alter table public.app_settings add constraint app_settings_max_request_days_range check (
  key <> 'max_request_days'
  or (jsonb_typeof(value) = 'number' and (value)::numeric = trunc((value)::numeric)
      and (value)::numeric between 1 and 365)
);
alter table public.app_settings add constraint app_settings_hr_setting_attributed check (
  key not in ('session_idle_timeout_minutes', 'max_request_days') or updated_by is not null
);

-- ── (3) Maximum request length: a setting, checked for new requests ──────────
alter table public.leave_requests drop constraint leave_requests_max_length;
alter table public.leave_requests drop constraint leave_requests_days_range;
alter table public.leave_requests add constraint leave_requests_days_range
  check (days between 1 and 365);

create function public.leave_requests_max_length_guard()
returns trigger
language plpgsql
as $$
declare
  max_days integer;
begin
  select (s.value)::integer into max_days from public.app_settings s
   where s.key = 'max_request_days';
  if new.end_date - new.start_date + 1 > coalesce(max_days, 90) then
    raise exception 'A request can be at most % calendar days.', coalesce(max_days, 90)
      using errcode = 'check_violation', constraint = 'leave_requests_max_length';
  end if;
  return new;
end;
$$;
create trigger leave_requests_max_length
  before insert or update of start_date, end_date on public.leave_requests
  for each row execute function public.leave_requests_max_length_guard();
