# Test maintenance — weekday-dependent leave dates (2026-12-03)

Separate from TASK-050; test-only, no production code or business rule changed.

Four tests (one in `tests/leave-requests/cancel.test.ts`, one in
`tests/notifications/notifications.test.ts`, each on both stores) booked leave at fixed offsets from
today and expected three working days. The count depends on the run day's weekday: run on Wed
2026-12-02 the range was Wed–Fri (3 days), on Thu 2026-12-03 it was Thu–Sat (2 days).

Fix: `mondayOffset(min)` in `tests/support/dates.ts` gives an offset that lands on a Monday, so those
ranges are always Monday–Wednesday. Assertions are unchanged.

Not changed, possibly the same class of problem (not verified): two-day ranges at fixed offsets
elsewhere in these two files (`submit(ana, Vacation, 70, 71)` in cancel; the API bodies using
`daysFromToday(offset)` to `offset + 1` in notifications) could be a Saturday–Sunday, with no working
day, when the suite runs on a Saturday. Prefer `mondayOffset` or `future()` for new request dates.
