# Time, timestamps and Philippine Time (learned in TASK-049)

- **Two kinds of value, two formatters.** A TIMESTAMP (`created_at`, `respond_by`, a ledger or audit
  time) is an instant, stored in UTC, shown in Philippine Time: `formatDateTime` ("Dec 2, 2026, 5:12 PM
  PHT") or `formatTimestampDate` ("Dec 3, 2026"). A DATE-ONLY value (`start_date`, `end_date`, holiday
  dates, `YYYY-MM-DD`) is a calendar date and is shown as written with `formatDate` / `formatDateRange`.
- **`formatDate(timestamp)` is a quiet bug.** It reads the first ten characters, i.e. the UTC date: a
  request submitted at 20:00 UTC on 2 Dec is 4 AM on 3 Dec in Manila, yet read "Dec 2". Fourteen call
  sites did this until validation found them (submitted-on, notification dates, `respondBy`, `asOf`).
  `tests/time/display-conventions.test.ts` now fails on `formatDate(` given a timestamp field.
- **Label the zone yourself.** `Intl` prints "GMT+8" for Asia/Manila; `lib/time.ts` appends " PHT". It
  passes an explicit `timeZone`, and computes Philippine dates with a fixed +08:00 shift (no DST since
  1978), so the output never depends on the host machine or the browser — no hydration mismatch.
- **Test the host-zone independence for real.** Setting `process.env.TZ` at runtime works in Node;
  `tests/time` and `tests/leave-calendar/timezone.test.ts` run under several zones, the e2e opens the
  audit page in browsers set to UTC, Los Angeles and Auckland, and the whole unit suite was run with
  `TZ=America/Los_Angeles` and `TZ=Pacific/Auckland`.
- **Boundaries to test:** 15:59:59Z vs 16:00:00Z (midnight in Manila), month ends, New Year,
  29 February.
- **Business rules use Philippine dates too (TASK-065).** Past-start, cancel-before-start, accrual
  months, audit filters, nudges and Analytics cutoffs read `phtToday` / `phtMonthOf` in TypeScript and
  `public.pht_date(ts)` in SQL (one +08:00 shift, an argument so the boundary is testable without faking
  `now()`). A test that builds "today" from `toISOString()` fails between 16:00 and 24:00 UTC: use
  `phtToday`. What stays UTC is wire formats, instant comparisons and date-only arithmetic.
- **Text built on the server for other channels** (notification emails, TASK-058) must use the same
  formatters, not `toLocale*`.

## Test dates must work on every weekday (learned in TASK-081)

- **`daysFromToday(n)` has a different weekday every day the suite runs.** Leave counts business days
  (TASK-038), so a request whose dates are only Saturday and Sunday is refused ("These dates have no
  working days"). A test that books a single day or a short range straight from `daysFromToday` passes
  Monday to Friday and fails every weekend; TASK-081 found four such cases.
- **Fix the test, keep the intent.** Anchor far-future dates on a Monday (`mondayOffset(70) - 70` shift),
  or move one weekend day to the next weekday (`weekday()` in `cancel.test.ts`). Leave dates near today
  alone: they test the past-start and backdate boundaries relative to today. A test that expects a
  day count (`before - 2`) needs a range with a fixed count, such as Monday to Tuesday.
- **Prove it with a fake clock, not by waiting for a Saturday.** Run the file with only `Date` faked
  (`vi.useFakeTimers({ toFake: ["Date"], now, shouldAdvanceTime: true })` in a throwaway setup file)
  for each of the seven weekdays and count failures that say "no working days". Before the fix:
  Saturday and Sunday fail; after: none. Do not read the other failures of such a run as weekday bugs:
  PGlite stamps rows with its own clock, so a faked JavaScript clock reorders audit rows
  (`['cancelled','submitted']`), which is a limit of the check, not of the tests.
