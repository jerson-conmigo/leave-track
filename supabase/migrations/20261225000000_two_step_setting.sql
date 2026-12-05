-- TASK-063 — HR's master switch for two-step verification (ADR-LeaveTrack-E014 amendment).
--
-- `two_step_available` (0 = off, 1 = on; absent = off) lets HR allow Employees and Managers to
-- add an authenticator app themselves. HR Admins are always required to use one, whatever this
-- says. It gates NEW set-ups only. Stored like every HR setting (app_settings, audited by the
-- existing trigger); this migration only adds its value check and attribution.

alter table public.app_settings add constraint app_settings_two_step_available_range check (
  key <> 'two_step_available'
  or (jsonb_typeof(value) = 'number' and (value)::numeric in (0, 1))
);

-- A change to an HR setting always names who made it (extends the TASK-040 rule).
alter table public.app_settings drop constraint app_settings_hr_setting_attributed;
alter table public.app_settings add constraint app_settings_hr_setting_attributed check (
  key not in ('session_idle_timeout_minutes', 'max_request_days', 'two_step_available')
  or updated_by is not null
);
