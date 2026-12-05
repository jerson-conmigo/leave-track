-- ============================================================================
-- TASK-050 (ADR-LeaveTrack-E017): indexes for keyset pagination, approved by the
-- Product Owner after EXPLAIN ANALYZE on 60k requests / 10k resolution events.
--
--  * resolution events had no index on their order: every /audit page scanned the
--    whole table (first page 6.6 ms → 0.13 ms).
--  * the pending queue read all pending rows and sorted them (HR Admin first page
--    15.4 ms → 2.9 ms). Partial: only live pending requests.
--
-- audit_log already has audit_log_occurred_idx (occurred_at desc, id).
-- Indexes only: no data or schema change.
-- ============================================================================

create index balance_resolution_events_occurred_idx
  on public.balance_resolution_events (occurred_at desc, id);

create index leave_requests_pending_created_idx
  on public.leave_requests (created_at desc, id)
  where status = 'pending' and not is_deleted;
