-- TASK-038 Phase A (D9, ADR-LeaveTrack-E008): business-day counting and the holiday calendar.
--
-- (1) holidays — HR maintains Philippine national holidays (each year, from the official
--     proclamations) and company holidays; one region. A holiday is never edited or deleted;
--     it may be REMOVED (a one-time stamp) only before its date, so past counts stay explained.
-- (2) leave_requests.days + day_count_rule — the day count is computed ONCE, at submission, and
--     stored; every reader uses it. Every existing row is backfilled with its CALENDAR count
--     (pending ones too, P-A3), so no historical request — and no ledger delta or cancellation
--     reversal derived from it — ever changes. New requests store business days (Mon–Fri minus
--     live holidays), computed by lib/calendar/business-days.ts.
-- The 90-day maximum stays calendar-based: leave_requests_max_length is NOT changed.

-- ── (1) holidays ─────────────────────────────────────────────────────────────
create table public.holidays (
  id           uuid primary key default gen_random_uuid(),
  holiday_date date not null,
  name         text not null,
  kind         text not null,
  created_by   uuid references public.users (id) on delete restrict, -- null = seeded
  created_at   timestamptz not null default now(),
  removed_at   timestamptz,
  removed_by   uuid references public.users (id) on delete restrict,
  constraint holidays_name_length check (char_length(trim(name)) between 2 and 100),
  constraint holidays_kind_valid check (kind in ('regular', 'special_non_working', 'company')),
  constraint holidays_removal_pair check ((removed_at is null) = (removed_by is null))
);
-- One live holiday per date (one region).
create unique index holidays_live_date_key on public.holidays (holiday_date)
  where removed_at is null;
create index holidays_created_by_idx on public.holidays (created_by);
create index holidays_removed_by_idx on public.holidays (removed_by);
alter table public.holidays enable row level security;

-- Append-only, except a one-time removal of a holiday whose date has not come yet (P-A4).
create function public.holidays_append_only()
returns trigger
language plpgsql
as $$
begin
  if tg_op = 'UPDATE'
     and old.removed_at is null and new.removed_at is not null
     and (new.id, new.holiday_date, new.name, new.kind, new.created_by, new.created_at)
         is not distinct from
         (old.id, old.holiday_date, old.name, old.kind, old.created_by, old.created_at) then
    if old.holiday_date <= (now() at time zone 'utc')::date then
      raise exception 'Holiday % has already started or passed; it stays in the calendar.',
        old.holiday_date
        using errcode = 'check_violation', constraint = 'holidays_remove_future_only';
    end if;
    return new;
  end if;
  raise exception 'holidays is append-only (% refused)', tg_op
    using errcode = 'restrict_violation', constraint = 'holidays_append_only';
end;
$$;

create trigger holidays_no_update_delete
  before update or delete on public.holidays
  for each row execute function public.holidays_append_only();
create trigger holidays_no_truncate
  before truncate on public.holidays
  for each statement execute function public.holidays_append_only();

-- ── (2) leave_requests.days ──────────────────────────────────────────────────
alter table public.leave_requests
  add column days integer,
  add column day_count_rule text;

-- Backfill EVERY row (deleted, pending, decided, cancelled) with its calendar count.
update public.leave_requests
   set days = end_date - start_date + 1, day_count_rule = 'calendar';

alter table public.leave_requests
  alter column days set not null,
  alter column day_count_rule set not null,
  add constraint leave_requests_day_rule_valid
    check (day_count_rule in ('calendar', 'business')),
  add constraint leave_requests_days_range check (days between 1 and 90),
  -- a calendar count is exactly the inclusive span; a business count never exceeds it
  add constraint leave_requests_calendar_days_exact
    check (day_count_rule <> 'calendar' or days = end_date - start_date + 1),
  add constraint leave_requests_business_days_bound
    check (day_count_rule <> 'business' or days <= end_date - start_date + 1);

-- A stored count is never recalculated: days and day_count_rule are immutable after insert.
create function public.leave_requests_days_immutable()
returns trigger
language plpgsql
as $$
begin
  if new.days is distinct from old.days
     or new.day_count_rule is distinct from old.day_count_rule then
    raise exception 'A request''s day count is fixed at submission (TASK-038).'
      using errcode = 'check_violation', constraint = 'leave_requests_days_immutable';
  end if;
  return new;
end;
$$;

create trigger leave_requests_days_fixed
  before update of days, day_count_rule on public.leave_requests
  for each row execute function public.leave_requests_days_immutable();
