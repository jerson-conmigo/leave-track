# ADR-LeaveTrack-E017 — Filtering and Keyset Pagination

**Status:** Accepted (TASK-050, 2026-12-03; independently reviewed; signed off 2026-12-04; screen paging replaced by E018, API keyset unchanged) · **Story:** US-23 (AC1) ·
**BR-15, BR-04** · Closes backlog B21. CSV export (US-23 AC2) is TASK-051.

## Context

`/audit` stopped at the newest 500 rows, and `/requests` and `/approvals` returned everything with no
way to narrow it. Offsets shift when rows arrive; scope must stay in SQL.

## Decision

- **Structured filters only** — no free-text search (never over leave reasons).
  My requests: status, leave type, leave dates (overlap). Approvals (**pending only**): person, type,
  dates. Audit event log: employee, type, **Action**, event date. Resolution events: employee, type,
  event date. Other audit histories and weekend / holiday work requests are out of scope.
- **New paged repository methods** beside the old ones, whose signatures and behaviour are unchanged
  (their row mapping is now shared with the paged forms).
- **Keyset order** `timestamp desc, id asc`; `limit size + 1`, never `OFFSET`. On screen a **Records per page** dropdown under each list offers
  5, 10, 20 and 100, **default 10**, kept only in the URL (`per`, and `rper` for resolution events;
  nothing is saved). The API keeps its own default of 50, max
  100.
- **Cursor** `base64url({v, k: list, f: filter hash, t: timestamp, i: id})`, `t` with six fraction
  digits produced by the database and bound back as `::text::timestamptz`. Not signed: it only picks
  a starting position — every query applies the same scope predicate, so a forged one can't widen
  access. Malformed, oversized, wrong-list or wrong-filter cursors: pages show the newest records
  with a notice; the API answers 400.
- **Scope in SQL:** My requests `user_id = session`; the queue `public.can_decide(session, …)` on
  every statement (a person filter is ANDed with it); audit lists HR Admin only. `is_deleted` rows are
  excluded where they were before.
- **Pages:** plain GET forms with native controls and no cursor field (applying filters returns to
  the newest page); "Newest" and "Older" links. `/audit` pages its two lists independently
  (`cursor`, `rcursor`).
- **API** `GET /api/leave-requests`: pagination is **opt-in** (`limit` or `cursor` → one page plus
  `nextCursor`). Without the new parameters the response is unchanged, and `scope=team&status=all`
  ignores them.

## What paging does and does not guarantee

- Newly inserted rows never shift, duplicate or drop rows already paged past.
- **Not a snapshot:** a row changed between two page requests shows as it is when its page is read,
  and can leave or enter a filtered list.
- A transaction that commits late with an older timestamp can be missed until the reader reloads
  from Newest.

## Limitations

- **Filtered, unpaged API requests can return large result sets.** With filters but no `limit` or
  `cursor`, every match comes back (read internally in pages of 100) with no cap and no
  `nextCursor`; the pages are separate reads, so this is not a snapshot either. Clients that may
  match many rows should send `limit`.
- Audit date filters match **UTC** days while times show in PHT, so an event between 00:00 and 08:00
  PHT counts as the day before. TASK-065 owns any change.
- Signed-in pages need JavaScript (the app-wide `app/(app)/loading.tsx`); the forms are not usable
  with it off. Dropped from this task's requirements.
- An old audit date range is slow (the UTC-date expression can't use the index) — follow-up.

## Indexes (approved after measurement)

`20261227000000_paging_indexes.sql`. 60k requests (2,982 pending), 117k audit rows, 10k resolution
events, local Supabase, rolled back; main query, median of 5, warm cache:

| Scenario                          | Before  | After   |
| --------------------------------- | ------- | ------- |
| Queue, HR (120 reports), first    | 15.4 ms | 2.9 ms  |
| Queue, HR, deep                   | 8.3 ms  | 3.0 ms  |
| Queue, manager, first             | 13.7 ms | 7.5 ms  |
| Queue, manager, deep              | 9.8 ms  | 8.8 ms  |
| Resolution events, first          | 6.6 ms  | 0.13 ms |
| Resolution events, deep           | 3.3 ms  | 0.17 ms |
| Audit, one old week (not indexed) | 15.6 ms | 19.6 ms |

My requests (0.1–0.4 ms) and the other audit reads (0.2–0.6 ms) need no new index. Index size and
write cost were not measured.

## Real-driver precision check

Through `postgres.js` on local Supabase, rolled back (row and index counts unchanged): each of the
four paged methods walked six rows one per page — instants 1 µs apart, two of them exactly
equal — in exact order. A string cursor bound as `timestamptz` also kept its microseconds
with `postgres.js` 4.1.1; the text cast stays as a safeguard. The paging indexes were already present in the local
database for this walk; the phase 3 walk (audit list) ran without them.
