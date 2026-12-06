# ADR-LeaveTrack-E010 — Leave and Work-Request Conflicts

**Status:** Accepted (TASK-060, 2026-12-01) · **Requirement:** PRD R-12 · **Stories:** US-01,
US-25 · Builds on ADR-E008 (business days, holidays), E009 (work requests; lock order from the
TASK-059 amendment), E005 (routing), E007 (notifications)

## Context

A day must not be both charged as leave and claimed as holiday / rest day work (CTO or cash).
Before TASK-060 neither submission path read the other table and no database rule linked them.
The agreed rule blocks in both directions while both requests are live (pending or approved);
rejected, cancelled or withdrawn requests block nothing; HR may let both stand with a reasoned,
recorded exception.

## Decision

- **Matching on charged days only (D1).** A leave request _charges_ the days its stored `days`
  counted: every date for calendar-rule leave (before TASK-038); for business-rule leave, weekdays
  that were not a live holiday **when the leave was submitted** (holiday `created_at` ≤ leave
  `created_at`, not removed by then). One SQL function, `public.leave_charges_date(leave, date)`,
  and its TypeScript mirror `lib/calendar/charged-dates.ts` (parity- and invariant-tested:
  charged dates = stored `days`).
- **Known limitation (accepted, documented, not widened).** Every work request is on a weekend or
  holiday, which business-rule leave never charges, so a weekend / holiday work request inside a
  business-day leave is **not blocked**. Conflicts arise only from calendar-rule leave and from
  holidays added after the leave was submitted (the leave really was charged for that day). The
  approval card shows a **non-blocking warning** whenever live leave's calendar range covers the
  work date (also on /work-requests and /payroll for HR).
- **Database enforcement.** A `before insert` trigger on `work_requests` and on `leave_requests`
  (also `update of user_id, start_date, end_date`) takes
  `pg_advisory_xact_lock(hashtext('user-dates:' || user_id))` and only then checks the other
  table — so of two concurrent submissions for the same employee, the second sees the first.
  Refusals raise `work_requests_leave_conflict` / `leave_requests_work_conflict`; the services'
  pre-checks give the specific message first. The memory store mirrors both (same constraint
  names).
- **No approval-time check.** Inserts are guarded and no status moves a request back to live, so
  approval cannot create a conflict; the only conflicts that exist are HR exceptions (by design) or
  data from before TASK-060.
- **HR exceptions and dispositions** — `work_conflict_exceptions`, append-only, RLS on:
  `keep_both` (an exception: both may stand, either submission order; the only disposition the
  guard honours) or `follow_up` (an existing conflict HR resolves outside the app). A reason is
  required; the record is attributed to an HR Admin (trigger), never on their own date, at most
  one per employee, date and disposition, and must reference something live to resolve. Neither
  disposition changes or cancels any request. A `conflict_exception` event is written on the
  linked work request, and the employee and their manager are notified
  (`work_request.conflict_exception`; never the HR Admin who recorded it). HR manages them from
  the HR section of /work-requests: the queue of existing conflicts and "Record an exception".
- **Lock order (ADR-E009, binding).** The per-employee lock is taken by the insert trigger, i.e.
  before TASK-059's CTO balance-row lock (insert first, then `for update` on the balance); work
  request inserts take only the per-employee lock; no path takes it after a balance row.
- **Leave calendar (TASK-061 AC2/AC3, moved here).** The leave form shows a shadcn Calendar
  (react-day-picker 10.0.2) in sync with the Start / End inputs: weekends and holidays are muted
  but selectable (never disabled), the range visibly includes them, the counted total excludes
  them, and each day's accessible name says when it isn't counted. TASK-061 added each holiday's
  name and type (in the day's accessible name and a "Holidays in your range" list) and the
  balance the request would leave.

## Consequences

- Positive: double compensation for a charged leave day is impossible, race-proof, in both
  directions; HR keeps an auditable way out; TASK-027 overlap, TASK-038 counts and TASK-059 CTO
  integrity are untouched.
- Negative / accepted: the weekend / holiday-inside-leave case is only warned about (D1). PGlite
  proves the rule, not the lock — real-Postgres verification is TASK-042 AC7. Existing conflicts
  (pre-deploy check `supabase/checks/leave_work_conflicts.sql`) stay until HR records a
  disposition.
