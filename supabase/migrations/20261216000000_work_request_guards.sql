-- TASK-038 validation remediation (ADR-LeaveTrack-E009).
--
-- (1) A database-level state machine for work_requests. The application already updates only
--     `where status = 'pending'`; this makes the rule independent of the application:
--       * the ONLY permitted UPDATE is pending → approved | rejected | cancelled, once, with the
--         request's own facts (employee, date, classification, holiday snapshot, hours,
--         compensation, reason, created_at) unchanged;
--       * a decided or withdrawn request can never change again (not even back to pending);
--       * requests are never deleted or truncated.
--     It does not depend on the CTO ledger, payroll or notification unique keys.
--
-- (2) The CTO conversion (cto_hours_per_day) must be CONFIRMED by HR, not a shipped default.
--     Migration 20261215 seeded 8 with no actor; that row is removed here, and a value can only
--     exist together with the HR Admin who set it (updated_by). Until HR sets it, CTO approval is
--     refused (409, the existing missing-setting protection). Local dev/test data sets a SAMPLE
--     value in supabase/seed.sql. To set it (until the TASK-040 settings page):
--       insert into app_settings (key, value, updated_by, updated_at)
--       values ('cto_hours_per_day', '8', '<hr admin user id>', now())
--       on conflict (key) do update set value = excluded.value,
--         updated_by = excluded.updated_by, updated_at = now();

-- ── (1) work_requests transition guard ───────────────────────────────────────
create function public.work_requests_transition_guard()
returns trigger
language plpgsql
as $$
begin
  if tg_op = 'UPDATE'
     and old.status = 'pending'
     and new.status in ('approved', 'rejected', 'cancelled')
     and (new.id, new.user_id, new.work_date, new.classification, new.holiday_id,
          new.holiday_name, new.hours, new.compensation, new.reason, new.created_at)
         is not distinct from
         (old.id, old.user_id, old.work_date, old.classification, old.holiday_id,
          old.holiday_name, old.hours, old.compensation, old.reason, old.created_at) then
    return new;
  end if;
  raise exception 'work_requests: only a pending request can be decided or withdrawn, once (% refused)', tg_op
    using errcode = 'restrict_violation', constraint = 'work_requests_transition_guard';
end;
$$;

create trigger work_requests_transition
  before update or delete on public.work_requests
  for each row execute function public.work_requests_transition_guard();
create trigger work_requests_no_truncate
  before truncate on public.work_requests
  for each statement execute function public.work_requests_transition_guard();

-- ── (2) cto_hours_per_day: only an HR-confirmed value ────────────────────────
delete from public.app_settings where key = 'cto_hours_per_day' and updated_by is null;
alter table public.app_settings add constraint app_settings_cto_hours_per_day_confirmed check (
  key <> 'cto_hours_per_day' or updated_by is not null
);
