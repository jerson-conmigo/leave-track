# Retro — TASK-050 Search, filtering and keyset pagination (Done; signed off 2026-12-04)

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

Closes backlog **B21** (the audit log's 500-row cap).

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

## Validation status (correction, 2026-12-03)

The "validation" above was run by the same assistant that implemented the task: a self-check, **not**
independent validation. TASK-050 was marked Done on that basis and has been returned to In Progress.
The independent reviews are recorded below; the Product Owner signed off on 2026-12-04.

## Independent review (2026-12-03, pr-verifier on ecc5856): PASS WITH ISSUES

All three criteria passed. Fixed afterwards: the glossary's "next 50", a missing test for deleted
pending requests in "available", stale comments. Product Owner decisions:

- **API parameter quirks: left as they are.** A parameter meant for the other scope still selects the
  filtered path and is validated, then ignored (`scope=team&requestStatus=approved` returns the
  pending queue; `scope=mine&person=zzz` is a 400); an empty `cursor=` or `limit=` counts as absent.
- **CI coverage** was already under its function threshold before this task: TASK-075.
- Backlog: a "request decided" notification links to `/requests`, where an older request may not be
  on the first page.
- `request-form.mobile.spec.ts` had TWO intermittent tests: "working-day preview" and "TASK-060:
  the leave calendar — a range across a weekend". (An earlier version of this line said they were
  fixed within TASK-068 before any fix existed. The cause and fix belong to TASK-076, which still
  needs its own validation.)

Not verified by the reviewer: the index timing table, the 600-combination run, the real-driver
precision check for the queue, audit and resolution lists, the real-Supabase suite, Linux CI.

A second independent review (2026-12-04) of the follow-up changes: PASS WITH ISSUES. No production
behaviour changed and the new test catches the fault in both stores. Its documentation findings (the
README's audit description, this retro, B21 wording, a test title, a comment) were then corrected as
text only, without a further review (Product Owner decision).
