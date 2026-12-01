# ADR-LeaveTrack-E009 — Holiday / Rest Day Work Requests (CTO and cash)

**Status:** Accepted for implementation (TASK-038 Phase B, 2026-11-30) — defaults D-1…D-9 pending
HR/payroll confirmation; **CTO approvals are blocked in production until HR confirms D-1** · **Stories:** US-25 · Reuses ADR-E008 (holidays), E005 (routing), E006
(ledger), E007 (notifications)

## Context

Employees sometimes work on a weekend/rest day or a holiday and should be compensated — either
with paid time off (CTO) or with pay handled by HR/payroll. Philippine pay treatment differs by
day type (rest day, regular holiday, special non-working holiday, combinations) and by employment
terms; LeaveTrack must not calculate pay or assume one statutory multiplier.

## Decision

- **A lightweight request, not a timesheet:** `work_requests` (date, hours, CTO or cash, reason).
  No clock-in/out, attendance or project time.
- **Classification is derived, never chosen:** from the weekday (Saturday/Sunday = rest day for
  everyone, D-9) and the live holiday on the date (Phase A calendar), snapshotted on the request
  (`classification`, `holiday_id`, `holiday_name`). A rest day that is also a holiday gets the
  combined value. An ordinary working day is refused.
- **No duplicate compensation:** one live (pending/approved) request per employee and date (unique
  partial index); one outcome per request. A new one is allowed after rejection or withdrawal.
- **Approval:** `public.can_decide` (ADR-E005), never the employee (CHECK + guarded update). One
  transaction: status-guarded update + outcome + append-only event + notification.
- **State machine in the database** (validation remediation, migration 20261216): a trigger allows
  only `pending → approved | rejected | cancelled`, once, with the request's facts unchanged, and
  refuses deletes. It and the application's `status = 'pending'` guard are each tested on their
  own, without relying on the ledger / payroll / outbox unique keys.
- **CTO outcome:** a separate tracked leave type `CTO` with `accrues = false` (no policy — a
  trigger refuses one — and no monthly accrual). Credit = `round(hours ÷ cto_hours_per_day, 2)`
  (app setting, D-1 — **no shipped default**: a value must record the HR Admin who confirmed it,
  and CTO approval is refused until one exists; dev/test seed a sample 8) written with its ledger
  row in ONE statement, `source =
  'compensation'`, `source_key = 'compensation:<request>'` (exactly once). CTO is spent through the
  normal leave request flow (business days); a CTO request above the available CTO is **blocked**
  (it can't go below zero), and CTO is excluded from negative-balance resolutions (D-6).
- **Integrity (TASK-059, audit M1 + M2 — amendment):**
  - _No CTO overdraw, ever._ Branching on `accrues = false`, never on the name: the submission
    re-checks confirmed − pending **inside the insert transaction**, under a `FOR UPDATE` lock
    on the balance row; approval decrements only `where balance >= days` in the one
    balance-and-ledger statement and is otherwise **refused (409) with the request left
    pending** — for every approver, HR Admins included (no override; the below-zero part of D-6
    is decided). The trigger `leave_balances_non_accruing_floor` refuses a negative
    non-accruing balance from any writer, direct SQL included. Accruing types keep the HR
    override and the `NEGATIVE_BALANCE` warning.
  - _Credits verified by the database._ `balance_ledger.work_request_id` is a stored generated
    column derived from `source_key` (`compensation:<id>`) with a foreign key to
    `work_requests` — existing rows were linked without any UPDATE, so the ledger's append-only
    trigger was never disabled. A compensation row must be linked
    (`balance_ledger_compensation_linked`), at most once per request
    (`balance_ledger_compensation_once`), and match an **approved CTO** request of the **same
    employee** for exactly its **`cto_days`** on a **non-accruing** type
    (`balance_ledger_compensation_valid`, after-insert). The migration refused to run on data
    that broke these rules (pre-deploy check: `supabase/checks/cto_integrity.sql`).
  - _Lock order (binding for TASK-060):_ request-level locks — the `leave_requests` /
    `work_requests` row, and TASK-060's per-employee lock taken by its insert trigger — are
    always taken **before** a `leave_balances` row lock; the CTO submission inserts first and
    locks the balance row after. No path takes a request-level lock after a balance row.
    PGlite proves the rules only; lock contention is verified on real Postgres (TASK-042 AC6).
- **Cash outcome:** one `payroll_compensation_records` row (unique per request) with the
  classification and hours; HR Admin (D-8) marks it `processed` once, with an optional payroll
  reference, never their own. Nothing is calculated or paid by the app.
- **History:** `work_request_events` is append-only (submitted, approved, rejected, cancelled,
  payroll_processed).

## Consequences

- Positive: the existing approval, ledger, leave-request and notification machinery is reused;
  CTO never mixes with accrual; duplicates are impossible at the database level.
- Negative / open: one conversion rate for every day type (D-2); no CTO expiry (D-5); no
  attachments; Saturday/Sunday rest days for everyone; HR Admin acts as payroll — all recorded as
  defaults to confirm with HR/payroll (backlog).
