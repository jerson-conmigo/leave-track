# ADR-LeaveTrack-E016 — Leave Calendar, Charged Dates and Philippine Time

**Status:** Accepted (TASK-049, 2026-12-02) · **Stories:** US-22 · **BR-15** · Builds on ADR-E015
(scope), E010 and E008 (charged days, business days), TASK-060 (accessible calendar)

## Context

Managers and HR need to see who is out and when — and only the people their role may see. Leave
counts business days, fixed at submission (ADR-E008/E010), so "where does this leave sit on the
calendar?" must agree with the stored `days`. The app also stored and displayed everything in UTC,
though its users work in Philippine Time.

## Decision

- **A read-only, server-rendered `/calendar`** (no schema change, no API route): a month grid on wide
  screens, a list on phones, the same data in both (`?layout=grid|list` overrides). Plain links for
  month, view, person and day, so it works without JS and is operable by keyboard.
- **One scope definition.** "Who may I see" (me / team = direct reports / org) moved out of
  Analytics into `lib/scope/` (`people.ts` the SQL, `memory.ts` the mirror, `types.ts` the views,
  labels and role map) and both features use it. The SQL text is byte-identical to the version TASK-048
  shipped (SHA-256 checked before and after) and Analytics' tests are unchanged apart from the path.
  A person filter can only narrow inside the scope; an unentitled or inactive actor gets nothing.
- **Approved and pending leave only.** Rejected, cancelled and soft-deleted requests never appear. The
  store selects an explicit column list — id, person name, leave type, status, start, end, `days`,
  charged dates — and never a reason, decision note, balance, ledger row or email. A privacy test
  checks every SQL statement for forbidden terms and checks the serialized result and the rendered
  HTML for planted secrets.
- **Leave sits on the dates it actually charged.** `public.leave_charges_date(lr, d)` (ADR-E010) is
  the single rule: business-rule leave charges weekdays that were not holidays WHEN IT WAS SUBMITTED
  (`holidays.created_at <= leave.created_at` and not removed by then); older calendar-rule leave charges
  every date. So a holiday added later never removes a charged day, and one that existed at submission
  is never charged. The memory store uses its tested mirror `leaveChargedDates`. The stored `days`
  stays authoritative and is what the page shows (never a recount); tests require the charged dates
  across a request's whole range, month by month, to add up to exactly `days` (on both stores, and on
  real data through the real driver), including requests spanning two months and holidays added
  before and after submission. Weekends and live holidays are muted and written out ("Weekend",
  "Holiday: name"); a request charged on a date that is NOW a holiday still shows there (it was
  charged). Limitation: holiday history before TASK-038 does not exist, so older leave uses the
  calendar rule and shows every day.
- **Time convention (ARCH D19).** Timestamps are stored in UTC and DISPLAYED in Philippine Time
  (`Asia/Manila`, UTC+8, no daylight saving since 1978) with the label "PHT" appended by us (Intl
  prints "GMT+8"): `Nov 18, 2026, 5:12 PM PHT`. Date-only values (`start_date`, `end_date`, holiday dates)
  are calendar dates and are never converted. `lib/time.ts` (pure; a fixed +8h shift, explicit time zone
  in formatting) provides `phtDateOf`, `phtToday`, `phtMonthOf` and `formatPhtDateTime`; the shared
  `formatDateTime` delegates to it, so every place that shows a timestamp (12 components) changed
  together; `formatTimestampDate` ("Dec 3, 2026") gives the PHILIPPINE DATE of a timestamp — a
  submitted-on date, a respond-by deadline, the last accrual run (14 call sites, found in validation:
  they had been passing timestamps to the date-only `formatDate`, which reads the UTC date). Structural
  tests fail if anything formats a timestamp outside `lib/format`, or hands `formatDate` a timestamp
  field. Server
  and client render the same text whatever the host or browser zone (tested under several host zones
  and in the browser under three zones, with no hydration errors). The calendar's default month,
  Today, Previous/Next and day boundaries are Philippine dates.
- **Business-rule clocks (TASK-065, 2026-12-08): moved to Philippine Time.** TASK-049 left them on
  UTC (decision D2), so between 00:00 and 08:00 PHT (16:00–24:00 UTC the previous day) the calendar
  and displayed timestamps said "tomorrow" while these rules still counted "yesterday". TASK-065
  reviewed every rule; the Product Owner approved the recommended table below (a bare `/apply` on the
  recommended plan, 2026-12-08), so **the window is removed, not accepted**. SQL and TypeScript use
  the same fixed +08:00 shift: `public.pht_date(timestamptz)` (migration `20261228000000`) and
  `lib/time.ts` (`phtToday`, `phtDateOf`, `phtMonthOf`, `phtMonthBounds`, `withinPhtDays`); the old
  `todayUtc` / `utcMonthBounds` / `withinUtcDays` / `utcDay` were deleted so the compiler found every
  caller.

  | Rule | Decision | Where |
  |---|---|---|
  | Past-start validation | Moved | `leave_requests_backdate_guard` trigger, `submit.ts`, memory store, work requests' "no future work" check |
  | Holiday "already started" (found while reviewing) | Moved | `holidays_append_only` trigger, `holidays/service.ts`, the Holidays page |
  | Cancel before start | Moved | `cancel.ts`, the `cancellable` flag in `lib/data/views.ts` |
  | Accrual month and period | Moved (with nudges) | `currentPeriod`; the recovery earliest start (`earliestRecoveryStart`) and the policy schedule's "this month" follow it |
  | Audit date filters, org month stats | Moved | `public.pht_date(ts)` in the repository SQL, `withinPhtDays`, `phtMonthBounds` |
  | Nudges (day, month) | Moved (with accrual) | `nudgeClock` |
  | Analytics ledger cutoffs and years | Moved | `lib/analytics/*` (SQL cutoff = first instant of the next PHT month) |

  **Stays on UTC (not a business-rule clock):** ISO "…Z" wire formats (`to_char(… at time zone 'UTC'
  …)` in `lib/data/numbered.ts` and the notification payloads); instant-to-instant comparisons
  (`respond_by` against `now()`, `sessions_valid_after`, idle timeouts); date arithmetic on date-only
  values (`daysBefore`, `lib/calendar/*`, `policies/validation.ts`, `resolutions/apply.ts`), which
  has no time zone. The scheduled jobs run at 02:00–04:00 UTC (10:00–12:00 PHT), the same date on
  both clocks, so only manual runs inside the old window change. Migrations are forward-only: rows
  already saved keep the decision they were made under. Pinned at 15:59:59Z / 16:00:00Z and at
  month and year ends, memory and Postgres, in `tests/time/pht-business-rules.test.ts`.
- **Layouts and accessibility.** The grid is a real table (caption, scoped Monday-first weekday
  headers, one cell per day); below `md` each cell is compact — the day number and a count that opens
  the day (single-letter weekday heads, so seven columns fit 320px even at 200% text); from `md` a cell
  lists up to three people and "+N more". The list is an ordered list of headed days. Pending is
  written ("Pending approval") AND dashed; leave types are icon + name. Links are named so that the
  accessible name contains the visible text. A forced `?layout=` must set the element's own display
  (`table`, `flex`): `block` breaks `table-fixed`.
- **Limit.** At most 500 entries per month, ordered by start date; more is reported ("Showing the
  first 500 … pick a person or your team to narrow it down").

## Performance (measured, not assumed)

Representative data, rolled back afterwards: 60,021 requests, 299 people, ~4 requests per person
per month (a stress case), mixed statuses, 46 holidays; `ANALYZE`; `EXPLAIN (ANALYZE, BUFFERS)`, last of
three runs.

| Query | A: `start_date <= to and end_date >= from` | B: `daterange` overlap (existing GiST) | C: A + new btree `(end_date, start_date)` |
|---|---|---|---|
| Organisation month | 11.1 ms — **seq scan** | **8.7–8.9 ms** — bitmap scan, `leave_requests_no_overlap` | 8.1–8.6 ms |
| Team (60 entries) | 1.29 ms | **0.95 ms** | 1.23 ms |
| One person | 0.083 ms | **0.057 ms** | 0.090 ms |

The planned index (`20261226000000_calendar_index.sql`) gained at most ~0.5 ms over B, noise level, so it
was **not shipped**. The store writes the month overlap as `daterange(r.start_date, r.end_date, '[]')
&& daterange(from, to, '[]')`, which the existing partial GiST index
`leave_requests_no_overlap (user_id, daterange(...)) where status in ('pending','approved') and not
is_deleted` already serves. The remaining cost is the 500-row cap's per-row charged-date lookups.

## Consequences

- Positive: one scope rule for Analytics and the Calendar; no new index, table or dependency; the
  calendar cannot disagree with the stored day count; nothing private can reach the page; consistent
  Philippine-time display everywhere.
- Negative: a month with more
  than 500 leave requests shows the first 500 (the person and team filters narrow it).
