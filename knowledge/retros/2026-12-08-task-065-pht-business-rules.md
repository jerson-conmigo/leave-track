# TASK-065 — business-rule clocks on Philippine Time (2026-12-08)

## What shipped

Every date-sensitive rule moved from UTC to Manila dates, SQL and TypeScript together:
`public.pht_date(timestamptz)` (migration 20261228000000; the same +08:00 shift as `lib/time.ts`),
`phtToday` / `phtDateOf` / `phtMonthOf` / `phtMonthBounds` / `withinPhtDays`. The old UTC helpers were
deleted so the compiler listed every caller. The decision table and what stays UTC are in ADR-E016.

## Lessons

- Delete the old helper instead of changing what it returns: `tsc` then finds every caller.
- A SQL helper that takes the instant as an argument makes the 15:59:59Z / 16:00:00Z boundary testable
  in PGlite, where `now()` cannot be faked. Triggers themselves are tested against the real clock.
- A rule that turns "now" into a date or month hides in odd places: the recovery start month, the
  Analytics current year, the request form's date-picker hint (it read the browser's local date).
  Grep for `getUTC*`, `toISOString().slice(0, 10)`, `at time zone 'UTC'` and `now()` in SQL.
- Tests that build "today" from the UTC date fail between 16:00 and 24:00 UTC once the rule is Manila:
  use `phtToday` (tests/support/dates.ts, e2e/helpers.ts).

## Backlog

- The Playwright specs were not run (port 3000 was held by another process). `e2e/helpers.ts` changed:
  run `npm run test:e2e:supabase` and the mock e2e.
- The migration is not applied to the hosted project; it ships with the next deploy.
- No structural test yet that forbids new `toISOString().slice(0, 10)` "today" derivations.
- Rows saved before the migration keep the decision they were made under (forward-only).
