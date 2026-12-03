# Retro — TASK-050 Search, filtering and keyset pagination (Done 2026-12-03)

## Known limitation: signed-in pages need JavaScript

The app-wide `app/(app)/loading.tsx` (there since the initial commit) makes every signed-in page
stream: without JavaScript only "Loading…" shows, and the real content is never swapped in. TASK-050's
filters are plain GET forms with URL-driven state, but they are **not** usable with JavaScript off.

Product Owner decision (2026-12-03): the no-JavaScript requirement is dropped from TASK-050; the
loading screen is not changed here. Progressive enhancement can be evaluated as its own task.

Earlier "works without JS" statements are wrong for the same reason and were not edited here:
ADR-LeaveTrack-E015 (Analytics), ADR-LeaveTrack-E016 (Calendar) and the comments in
`components/analytics/view-links.tsx`, `components/leave-calendar/calendar-nav.tsx`,
`components/scope/person-picker.tsx` and `lib/leave-calendar/links.ts`.

## Test-run note: a "4.9 minute" timeout was the Mac sleeping

One landscape accessibility test timed out (30 s limit) but reported 4.9 m. `pmset -g log` showed idle
sleep from 17:45:05 to 17:49:56 (291 s) on 2026-12-02, during that run. For long local browser runs use
`caffeinate -i npm run test:e2e`, and check the power log before calling a timeout flaky.

## Backlog (existing behaviour, not fixed in TASK-050)

- **My requests overflows sideways at 200% text** on a phone: the "Pending" status badge (`Badge` is
  `shrink-0 whitespace-nowrap`). Measured 411 px in a 375 px viewport, the same with TASK-050's
  controls removed.
- **Approvals overflows sideways at 200% text** on a phone: the Approve / Reject button row. Measured
  468 px in 375 px, the same with TASK-050's controls removed.

## Follow-ups

- **Audit log, old date ranges are slow** (deferred by the Product Owner): the UTC-date filter
  `(occurred_at at time zone 'UTC')::date` can't use the index, so the log is walked from the newest
  row (15.6 ms and ~84k buffers for one old week among 117k rows; grows with the log). Candidate: the
  same UTC day boundaries as a timestamp range. Not measured.
- **Name order can differ between stores**: `listDecidablePeople` sorts by `lower(name)` with the
  database collation in Postgres and `localeCompare` in memory.
- Progressive enhancement for signed-in pages (see the limitation above).
- Filtered API requests without `limit` / `cursor` have no size cap (Product Owner decision;
  documented in ADR-E017). Revisit if a client matches many rows.

Closes backlog **B21** (the audit log's 500-row cap) (TASK-050 validated and signed off).

Added after APPLY (Product Owner): the screen page size is a per-list dropdown (5 / 10 / 20 / 100,
default 10, URL only). Paging the other tables is split into **TASK-066**.

## Found by validation

- **Year 0000 crashed the lists** (`from=0000-01-01` is valid ISO text, Postgres has no year 0):
  fixed in the page filters (dropped) and the list API (400).
- **The audit counts read as totals** ("10 records" with older ones behind): now "… on this page".
  Seen only in a screenshot.
- Verified: 600 filter combinations through `postgres.js` equal filtering the unpaged lists.

## Backlog from validation

- `GET /api/audit/{userId}` has the same year-0000 weakness (`AuditQuerySchema`, predates TASK-050).
- `e2e/request-form.mobile.spec.ts` "working-day preview" fails intermittently in landscape (the first
  typed start date is lost; seen 3 times, about 1 in 10–20). That test and form were not changed by
  TASK-050. Likely typing before the page is ready (not proven).
- The desktop sidebar's background stops short on tall pages (seen in screenshots; layout shell).
- The real-Supabase browser suite does not open the filtered lists and was not run.
