# TASK-081 retro — date-dependent tests failed on weekends

- **What happened:** three leave-request tests failed when the suite ran on a Sunday (UTC) and passed
  on weekdays. Cause: dates built as "today + N days" can be only Saturday and Sunday, and leave counts
  business days. Fixed in the tests only (see `knowledge/patterns/time-and-timestamps.md`).
- **Backlog (not done, not blocking):**
  - Nothing in CI runs the unit suite on a weekend. A weekly or on-demand job with a faked `Date` for
    Saturday and Sunday would catch the next test written with a raw `daysFromToday`. It needs a fix
    for the PGlite/JavaScript clock mismatch first (rows are stamped by two different clocks), or it
    reports false audit-order failures.
  - `daysFromToday` is still exported without a guard. A lint rule or a `businessDayRange()` helper
    would make the safe choice the default.
- **Checked and fine:** `holidays/service.test.ts`, `holidays/actions.test.ts` (dates are holiday
  dates, any weekday) and `notifications/notifications.test.ts` (already uses `mondayOffset`).
