-- ============================================================================
-- READ-ONLY pre-deploy check for migration 20261214000000_business_days (TASK-038 / D9).
-- Run against production BEFORE deploying it:
--   psql "$DIRECT_URL" -f supabase/checks/leave_request_days.sql
-- The migration backfills every request with its CALENDAR span and leaves the ledger untouched.
-- Any row below is an approved request whose approval ledger delta is NOT minus that span (e.g.
-- a manual correction): the backfilled `days` would then disagree with what was deducted.
-- Review each with HR before deploying (cancellation still reverses the ledger delta itself).
-- ============================================================================

select r.id, u.name as employee, t.name as leave_type, r.start_date, r.end_date,
       (r.end_date - r.start_date + 1) as calendar_span, -l.delta as deducted
  from public.leave_requests r
  join public.users u on u.id = r.user_id
  join public.leave_types t on t.id = r.leave_type_id
  join public.balance_ledger l on l.source_key = 'approval:' || r.id::text
 where l.delta <> -(r.end_date - r.start_date + 1)
 order by r.start_date;
