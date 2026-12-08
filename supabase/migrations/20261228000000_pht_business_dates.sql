-- TASK-065 (ADR-LeaveTrack-E016, ARCH D19) — date-sensitive business rules use Philippine Time.
--
-- Until now the database decided "today" with `(now() at time zone 'utc')::date`, one calendar day
-- behind Manila between 00:00 and 08:00 PHT. `public.pht_date(ts)` is the Philippine calendar date
-- of an instant: the SAME fixed +08:00 shift as lib/time.ts `phtDateOf` (Asia/Manila has had no
-- daylight saving since 1978). It takes the instant as an argument so the 15:59:59Z / 16:00:00Z
-- boundary can be tested without faking now(). Forward-only: rows already saved keep the decision
-- they were made under.

create function public.pht_date(ts timestamptz)
returns date
language sql
immutable
parallel safe
as $$
  select ((ts at time zone 'UTC') + interval '8 hours')::date
$$;

-- (1) Past-start validation: "today" is the Philippine date.
create or replace function public.leave_requests_backdate_guard()
returns trigger
language plpgsql
as $$
declare
  allowance integer;
begin
  if current_setting('leavetrack.allow_backdated', true) = 'on' then
    return new;
  end if;
  select max_backdate_days into allowance from public.leave_types where id = new.leave_type_id;
  if new.start_date < public.pht_date(now()) - coalesce(allowance, 0) then
    raise exception 'start date % is before the allowed window for this leave type', new.start_date
      using errcode = 'check_violation',
            constraint = 'leave_requests_backdate_window';
  end if;
  return new;
end;
$$;

-- (1b) Holiday removal: a holiday that has started (in Manila) stays in the calendar. Body is the
-- one from 20261214000000_business_days.sql with the Philippine date as "today".
create or replace function public.holidays_append_only()
returns trigger
language plpgsql
as $$
begin
  if tg_op = 'UPDATE'
     and old.removed_at is null and new.removed_at is not null
     and (new.id, new.holiday_date, new.name, new.kind, new.created_by, new.created_at)
         is not distinct from
         (old.id, old.holiday_date, old.name, old.kind, old.created_by, old.created_at) then
    if old.holiday_date <= public.pht_date(now()) then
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
