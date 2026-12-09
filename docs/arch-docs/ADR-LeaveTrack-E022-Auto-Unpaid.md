# ADR-LeaveTrack-E022 — Over-balance days become unpaid automatically (TASK-084)

**Status:** accepted · **Supersedes:** the resolution, recovery and negative-balance parts of
ADR-E006 (the ledger itself stays).

## Context

A request for more days than the balance used to be accepted, approved into a negative balance,
and then settled by HR through a "resolution" (unpaid days and/or accrual recovery, with a
response deadline, reminders and an expiry job). It was a lot of machinery for a simple fact:
the days beyond the balance are not paid.

## Decision

1. **Split at submission.** `leave_requests.unpaid_days` (numeric, 0 ≤ unpaid ≤ days) is set once,
   in the submission transaction, under the balance row lock:
   `unpaid = max(days − available, 0)` for an accruing tracked type. A database trigger refuses
   any later change; `days` was already fixed (ADR-E008).
2. **Only the paid part moves the balance.** A pending request holds back `days − unpaid_days`;
   approval deducts exactly that (a guarded `UPDATE … where balance >= paid`, with its ledger row
   in one statement); cancelling an approved request credits back what the approval deducted.
3. **A balance is never negative.** `leave_balances_non_negative` (CHECK). CTO keeps its stricter
   rule (a request beyond the balance is refused, TASK-059).
4. **Nothing left → refused.** A tracked type with 0 available is disabled in the request form and
   refused by the server ("choose Unpaid leave"). Unpaid is never limited.
5. **Accrual is unchanged** — no recovery deduction.
6. **The resolution feature is removed:** pages, nav item, API routes, expiry job and cron,
   notifications and nudges, accrual recovery, the audit resolution tab, the
   `resolution_response_days` setting. The tables are dropped by the migration.

## Consequences

- Migration `20261229000000_auto_unpaid.sql` backfills pending requests (oldest first), brings any
  negative balance to 0 with a `conversion` ledger row, then adds the CHECK and drops the
  resolution tables. Old `recovery` / `conversion` ledger rows and the setting history stay
  (append-only).
- Unpaid days are shown as "N days (M unpaid)" on requests, approvals and notifications.
  Reports that read a request's `days` still see the whole request.
- The one write the unpaid-days trigger allows is the submission transaction's, which names the
  request through the transaction-local setting `leavetrack.unpaid_init`.

## Addendum — seeders and production (TASK-086)

`npm run db:seed:holidays` and `npm run db:seed:demo` are the sanctioned way to put data into the
hosted project. Rules: insert-only (never update or delete), one transaction, explicit `--hosted`,
the database password prompted and never stored, the project ref typed back to confirm, and
`--dry-run` (the demo seeder runs every write and rolls back, so the database's own triggers and
constraints are exercised). The demo seeder refuses accounts that already hold data. Demo leave is
derived from one timeline (accrual → submission → approval/cancellation), so ledgers equal
balances and over-balance days are recorded as unpaid, as in this ADR.
