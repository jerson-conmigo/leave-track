-- TASK-060 — Leave and work-request conflict prevention (PRD R-12, ADR-LeaveTrack-E010).
--
-- Rule: a date can't be both CHARGED as leave and claimed as holiday / rest day work by the same
-- employee while both requests are live (pending or approved). Rejected or cancelled (incl.
-- withdrawn) requests block nothing.
--
-- "Charged" is the day count the leave actually deducted (decision D1 — business days only):
--   * calendar-rule leave (pre-TASK-038): every date in its range;
--   * business-rule leave: weekdays in its range that were NOT a live holiday when the leave
--     was submitted (holiday created at or before the leave, not removed by then) — the same set
--     the stored `days` counted.
-- KNOWN LIMITATION (documented, intentionally not widened): every work request is on a weekend
-- or holiday, which business-rule leave never charges — so a weekend/holiday work request inside
-- a business-day leave is NOT blocked. Only calendar-rule leave and holidays added after the
-- leave was submitted can conflict. The approval card warns the manager instead (non-blocking).
--
-- HR exceptions: work_conflict_exceptions (append-only). `keep_both` lets both records stand for
-- that employee and date (either submission order); `follow_up` records that HR resolves an
-- EXISTING conflict outside the app. Neither changes or cancels any request.
--
-- Concurrency: both inserts take the per-employee lock pg_advisory_xact_lock('user-dates:<id>')
-- BEFORE checking the other table. Lock order (ADR-E009): this lock is taken by the insert
-- trigger, i.e. before TASK-059's CTO balance-row lock; no path takes it after a balance row.
--
-- Pre-deploy: supabase/checks/leave_work_conflicts.sql lists existing conflicts (HR reviews them
-- individually in the app — nothing is changed automatically).

-- ── (1) The charged-day rule ─────────────────────────────────────────────────
create function public.leave_charges_date(lr public.leave_requests, d date)
returns boolean
language sql
stable
as $$
  select d between lr.start_date and lr.end_date
     and (
       lr.day_count_rule = 'calendar'
       or (
         extract(isodow from d) < 6
         and not exists (
           select 1 from public.holidays h
            where h.holiday_date = d
              and h.created_at <= lr.created_at
              and (h.removed_at is null or h.removed_at > lr.created_at)
         )
       )
     );
$$;

-- ── (2) HR exceptions and dispositions ───────────────────────────────────────
create table public.work_conflict_exceptions (
  id               uuid primary key default gen_random_uuid(),
  user_id          uuid not null references public.users (id) on delete restrict,
  work_date        date not null,
  disposition      text not null,
  origin           text not null,
  reason           text not null,
  leave_request_id uuid references public.leave_requests (id) on delete restrict,
  work_request_id  uuid references public.work_requests (id) on delete restrict,
  created_by       uuid not null references public.users (id) on delete restrict,
  created_at       timestamptz not null default now(),
  constraint work_conflict_exceptions_disposition_valid check (
    disposition in ('keep_both', 'follow_up')),
  constraint work_conflict_exceptions_origin_valid check (
    origin in ('new_conflict', 'existing_conflict')),
  constraint work_conflict_exceptions_reason_length check (
    char_length(trim(reason)) between 3 and 500),
  constraint work_conflict_exceptions_not_own check (created_by <> user_id),
  -- A new conflict is only ever resolved by letting both stand.
  constraint work_conflict_exceptions_new_keeps_both check (
    origin <> 'new_conflict' or disposition = 'keep_both')
);
-- One exception (keep_both) and at most one follow-up record per employee and date.
create unique index work_conflict_exceptions_one_per_date
  on public.work_conflict_exceptions (user_id, work_date, disposition);
create index work_conflict_exceptions_created_by_idx
  on public.work_conflict_exceptions (created_by);
create index work_conflict_exceptions_leave_idx
  on public.work_conflict_exceptions (leave_request_id);
create index work_conflict_exceptions_work_idx
  on public.work_conflict_exceptions (work_request_id);
alter table public.work_conflict_exceptions enable row level security;

create function public.work_conflict_exceptions_append_only()
returns trigger
language plpgsql
as $$
begin
  raise exception 'work_conflict_exceptions is append-only (% refused)', tg_op
    using errcode = 'restrict_violation', constraint = 'work_conflict_exceptions_append_only';
end;
$$;
create trigger work_conflict_exceptions_no_update_delete
  before update or delete on public.work_conflict_exceptions
  for each row execute function public.work_conflict_exceptions_append_only();
create trigger work_conflict_exceptions_no_truncate
  before truncate on public.work_conflict_exceptions
  for each statement execute function public.work_conflict_exceptions_append_only();

-- Attributed to an HR Admin; any referenced record belongs to that employee and date; and there
-- is something to resolve (a live leave charging the date, or a live work request on it).
create function public.work_conflict_exceptions_valid()
returns trigger
language plpgsql
as $$
begin
  if not exists (select 1 from public.users u where u.id = new.created_by and u.role = 'hr_admin') then
    raise exception 'Only an HR Admin can record a leave / work-request exception.'
      using errcode = 'check_violation', constraint = 'work_conflict_exceptions_hr_only';
  end if;
  if new.leave_request_id is not null and not exists (
    select 1 from public.leave_requests lr
     where lr.id = new.leave_request_id and lr.user_id = new.user_id
       and public.leave_charges_date(lr, new.work_date)) then
    raise exception 'That leave request is not this employee''s leave on %.', new.work_date
      using errcode = 'check_violation', constraint = 'work_conflict_exceptions_records_match';
  end if;
  if new.work_request_id is not null and not exists (
    select 1 from public.work_requests w
     where w.id = new.work_request_id and w.user_id = new.user_id
       and w.work_date = new.work_date) then
    raise exception 'That work request is not this employee''s work on %.', new.work_date
      using errcode = 'check_violation', constraint = 'work_conflict_exceptions_records_match';
  end if;
  if not exists (
       select 1 from public.leave_requests lr
        where lr.user_id = new.user_id and lr.status in ('pending', 'approved')
          and not lr.is_deleted and public.leave_charges_date(lr, new.work_date))
     and not exists (
       select 1 from public.work_requests w
        where w.user_id = new.user_id and w.work_date = new.work_date
          and w.status in ('pending', 'approved')) then
    raise exception 'There is no live leave or work request on % to resolve.', new.work_date
      using errcode = 'check_violation', constraint = 'work_conflict_exceptions_no_conflict';
  end if;
  return new;
end;
$$;
create trigger work_conflict_exceptions_valid
  before insert on public.work_conflict_exceptions
  for each row execute function public.work_conflict_exceptions_valid();

-- ── (3) The conflict guard on both inserts ───────────────────────────────────
create function public.leave_work_conflict_guard()
returns trigger
language plpgsql
as $$
declare
  clash_date date;
begin
  if tg_table_name = 'work_requests' then
    if new.status not in ('pending', 'approved') then return new; end if;
    -- Lock FIRST, then read: a concurrent leave insert for this employee has committed (and is
    -- visible to the statement below) or hasn't started its check yet.
    perform pg_advisory_xact_lock(hashtext('user-dates:' || new.user_id::text));
    select new.work_date into clash_date
     where exists (
       select 1 from public.leave_requests lr
        where lr.user_id = new.user_id and lr.status in ('pending', 'approved')
          and not lr.is_deleted and public.leave_charges_date(lr, new.work_date))
       and not exists (
         select 1 from public.work_conflict_exceptions e
          where e.user_id = new.user_id and e.work_date = new.work_date
            and e.disposition = 'keep_both');
    if clash_date is not null then
      raise exception 'Leave already covers % for this employee.', clash_date
        using errcode = 'check_violation', constraint = 'work_requests_leave_conflict';
    end if;
  else
    if new.status not in ('pending', 'approved') or new.is_deleted then return new; end if;
    perform pg_advisory_xact_lock(hashtext('user-dates:' || new.user_id::text));
    select w.work_date into clash_date
      from public.work_requests w
     where w.user_id = new.user_id and w.status in ('pending', 'approved')
       and public.leave_charges_date(new, w.work_date)
       and not exists (
         select 1 from public.work_conflict_exceptions e
          where e.user_id = new.user_id and e.work_date = w.work_date
            and e.disposition = 'keep_both')
     order by w.work_date
     limit 1;
    if clash_date is not null then
      raise exception 'A work request already claims % for this employee.', clash_date
        using errcode = 'check_violation', constraint = 'leave_requests_work_conflict';
    end if;
  end if;
  return new;
end;
$$;

create trigger work_requests_leave_conflict
  before insert on public.work_requests
  for each row execute function public.leave_work_conflict_guard();
-- The app never edits a leave request's employee or dates; checked anyway.
create trigger leave_requests_work_conflict
  before insert or update of user_id, start_date, end_date on public.leave_requests
  for each row execute function public.leave_work_conflict_guard();

-- ── (4) History and notifications learn the exception ────────────────────────
alter table public.work_request_events drop constraint work_request_events_action_valid;
alter table public.work_request_events add constraint work_request_events_action_valid check (
  action in ('submitted', 'approved', 'rejected', 'cancelled', 'payroll_processed',
             'conflict_exception'));

alter table public.notifications drop constraint notifications_type_valid;
alter table public.notifications add constraint notifications_type_valid
  check (type in ('request.submitted', 'request.decided', 'request.cancelled', 'resolution.proposed',
                  'resolution.accepted', 'resolution.declined', 'resolution.finalized',
                  'resolution.expired', 'request.reminder', 'resolution.reminder',
                  'accrual.missed', 'work_request.submitted', 'work_request.decided',
                  'work_request.conflict_exception'));
