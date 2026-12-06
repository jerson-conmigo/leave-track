-- TASK-046 (US-14, ADR-LeaveTrack-E014) — two-step verification events.
--
-- Supabase Auth keeps the authenticator apps (auth.mfa_factors); LeaveTrack only AUDITS changes
-- to them (append-only user_admin_events) and tells the person (in-app notification, a security
-- alert). No new table, no data migration.

-- ── (1) Audit actions ────────────────────────────────────────────────────────
alter table public.user_admin_events drop constraint user_admin_events_action_valid;
alter table public.user_admin_events add constraint user_admin_events_action_valid check (
  action in ('created', 'role_changed', 'manager_changed', 'deactivated', 'reactivated',
             'name_changed', 'email_changed', 'photo_changed', 'photo_removed',
             'mfa_enrolled', 'mfa_removed', 'mfa_reset'));

-- ── (2) Notifications ────────────────────────────────────────────────────────
alter table public.notifications drop constraint notifications_type_valid;
alter table public.notifications add constraint notifications_type_valid
  check (type in ('request.submitted', 'request.decided', 'request.cancelled', 'resolution.proposed',
                  'resolution.accepted', 'resolution.declined', 'resolution.finalized',
                  'resolution.expired', 'request.reminder', 'resolution.reminder',
                  'accrual.missed', 'work_request.submitted', 'work_request.decided',
                  'work_request.conflict_exception', 'identity_change.requested',
                  'identity_change.decided', 'identity_change.applied', 'security.mfa_changed'));
