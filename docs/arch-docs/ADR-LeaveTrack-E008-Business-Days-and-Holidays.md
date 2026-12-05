# ADR-LeaveTrack-E008 — Business-day counting and the holiday calendar

**Status:** Accepted (product decision D9, 2026-11-30) · **Task:** TASK-038 Phase A · **Stories:** US-18 · BR-13

## Context

Leave was counted in calendar days (`countDays`, backlog B5), recomputed from the dates wherever a
count was needed (form, submit check, balances, approval delta, notifications, audit). D9 asked
whether to switch to business days; that needs a holidays source and must not change any request
or ledger row that already exists.

## Decision

1. **Rule:** a leave day is a Monday–Friday that is not a **live** holiday. Holidays are
   Philippine national holidays (`regular`, `special_non_working`) and `company` holidays, all
   treated the same for counting; one region. One pure function, `lib/calendar/business-days.ts`
   `businessDays(start, end, holidays)`, is used by the server (both stores) and by the request
   form's preview with the same holiday dates — they cannot disagree.
2. **Stored, never recounted:** the count is computed **once, at submission**, and stored in
   `leave_requests.days` with `day_count_rule = 'business'`. Every later reader — the approval
   delta, the cancellation fallback, balances (pending), notifications and nudges, the audit
   report, request lists — reads the stored value; the inline SQL counts were removed. There is
   no second implementation in SQL. A trigger makes `days`/`day_count_rule` immutable; checks
   keep them sane (`1–90`; calendar = exact span; business ≤ span).
3. **Backfill:** every existing request (pending included) got `days = end − start + 1`,
   `day_count_rule = 'calendar'`, in the migration. Ledger deltas were never touched, and
   cancellation still reverses the approval's ledger delta, so existing balances and their
   reconciliation are unchanged.
4. **Zero working days → refused** (400) at submission. The **90-day maximum stays calendar-based**
   (`leave_requests_max_length` unchanged).
5. **Holiday calendar:** `holidays` (date, name, kind, created_by/at, removed_by/at). HR Admins add
   holidays — national ones from each year's official proclamation; the app fetches nothing. One
   live holiday per date. The table is append-only except a one-time **removal stamp, only before
   the holiday's date** (trigger). The seed holds clearly marked **sample** rows for development.
   A holiday added or removed later affects only requests submitted afterwards.

## Consequences

- Positive: one rule, one place; counts are auditable (`day_count_rule` says which rule produced
  them); no historical request or balance moves.
- Negative: counts are frozen at submission — a holiday proclaimed after an employee submitted
  doesn't refund the day (HR can ask the employee to withdraw and resubmit while pending).
  Per-employee rest days / shift schedules are out of scope (Saturday and Sunday for everyone).
- Pending (P-A1, backlog B48): the official Philippine holiday list must be entered by HR from
  each year's proclamation; the seeded rows are development samples only.
- Phase B (weekend/holiday work compensation — CTO and cash) will reuse this calendar to
  classify work dates; it is planned, not approved.
