# Retro — TASK-049 Leave calendar (2026-12-02)

**Built:** `/calendar` (read-only): a month grid on wide screens and a list on phones from the same
data; Monday-first weeks; approved and pending leave only; scope shared with Analytics through
`lib/scope`; leave placed on the dates it CHARGED (`leave_charges_date`, holidays as they were at
submission), `days` stored and authoritative; Philippine Time display app-wide (`lib/time.ts`).
ADR-LeaveTrack-E016, ARCH D19. TASK-065 opened for the UTC business-rule clocks.

**Went well:** measuring the query on 60k rows before shipping an index showed the existing GiST
index with a `daterange` overlap was as good — no migration. A one-scenario test over both stores and
a SHA-256 of the scope SQL made the Analytics → `lib/scope` move safe.

**Found by validation (independent of the apply run):** 14 call sites passed TIMESTAMPS to the
date-only `formatDate` (UTC date) — fixed with `formatTimestampDate` and a structural guard; a wide-grid
chip wrapped its icon onto its own line — fixed; the screenshots were the first time anyone looked at it.
Earlier, during apply: `className="block"` on a `<table>` broke `table-fixed` (fixed), weekday heads
overflowed at 200% text on 320px (single letters on phones).

## Backlog

- On a phone the controls (view, month, layout, person) fill the first screen; the calendar starts below
  the fold. Collapse the person picker / layout switch (e.g. a `<details>`), or make the month nav sticky.
- In the wide grid a long name truncates in its chip ("Sam Okaf…"); the full name is in the day detail,
  the list and for screen readers. A wider cell or a two-line chip would show more.
- The real-Supabase e2e (`e2e-supabase/`) doesn't open `/calendar`, and wasn't re-run for this task (port
  3000 was held by the dev server); the store was checked once through the real `postgres.js` driver,
  including reconciliation of charged dates with stored days.
- Holiday history before TASK-038 doesn't exist: older leave uses the calendar rule and shows every day.
- Rejected, cancelled and deleted leave is deliberately not shown; a manager can't see why a colleague's
  request disappeared (it is in Approvals / the audit report).
- TASK-065: align the UTC business-rule clocks with Philippine Time (past-start, cancel-before-start,
  accrual months, audit date filters and org month stats, nudges, Analytics ledger cutoffs).
