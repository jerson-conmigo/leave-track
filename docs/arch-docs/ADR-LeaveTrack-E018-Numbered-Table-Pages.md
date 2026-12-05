# ADR-LeaveTrack-E018 — Numbered Table Pages and Server-side Sorting

**Status:** Accepted for implementation (TASK-072, 2026-12-05); signed off by the
Product Owner 2026-12-05 (no independent validation). **Replaces** the *screen* paging of ADR-E017 (Newest / Older). The API's
keyset pagination in E017 is unchanged.

## Decision

- My requests, Approvals, the audit event log and resolution events use **anchored-offset** pages:
  numbered pages, a total, Go to page, 5 / 10 / 20 / 100 records (default 10) applied on choice.
- **Anchor:** a database timestamp with microseconds, kept in the URL (`anchor`, `ranchor`). Rows,
  total and newer-records count all use it. Filtering starts a new anchor; paging, sorting and size
  changes keep it. An invalid anchor starts a new one, with a notice.
- **Newer records** are counted on navigation or reload only. No polling.
- **Sorting** is server-side, from an allowlist per list (`lib/pagination/offset.ts`), with the id
  as tie-break. `ORDER BY` text never comes from the request.
- **Scope in SQL:** each list's `FROM` / `WHERE` is written once and shared by all its statements
  (`user_id`, `public.can_decide`, HR-only audit; soft-deleted rows excluded).
- A page past the end shows the last page, with a notice.
- **TanStack Table** (`@tanstack/react-table`, manual sorting and pagination) renders the desktop
  tables. Kept by the Product Owner after the prototype, for future use. No TanStack Query, row
  selection, bulk actions or column visibility. Phones use Sort by / Order choices.

## Limits: an anchor is not a snapshot

- A request decided by anyone leaves the Approvals queue, so later rows move up a page.
- A status change can move a row into or out of a filtered list, or reorder it when sorted by status.
- Renaming a person or leave type reorders lists sorted by it.
- A transaction that commits late with an older timestamp can appear below the anchor.
- Rows, total and newer count are separate statements, so a concurrent change can make them differ
  until the next load.

## Benchmark (AC5)

`BENCH=1 npx vitest run tests/bench` times every statement the real repository sends. 2026-12-05,
local Supabase (PostgreSQL 17.12, aarch64), 60k requests (2,983 pending), 117k audit rows, 10k
resolution events, seeded in a rolled-back transaction; 100 rows per page, first and last page,
every sort both ways, median of 5, warm cache; also the audit log with an old date range.
280 timings, **slowest 82.6 ms** (audit sorted by "By", last page); limit 200 ms. No new index.
Not measured: cold cache, concurrent load, network latency to a hosted database.

## TASK-073 (signed off by the Product Owner 2026-12-05; no independent validation)

- Users, user changes, holidays and policies use the same pages. `numbered()` is shared in
  `lib/data/numbered.ts` (memory mirror in `lib/data/mock/numbered.ts`).
- Name search on /users is the only free-text filter (Product Owner approved with the plan).
- Policies are flat, one row per (employee, leave type); a row's anchor time is its first live
  version.
- The 200 ms benchmark above does not cover these lists.
- Limits: withdrawing a pair's first version moves its anchor time later, so the row can count as
  newer. After paging or sorting (the address then carries an anchor), a row added in place on
  these screens is counted as newer rather than shown.
- /audit shows one change history at a time (settings, users, identity) as link tabs
  (`?history=`), numbered under the `h` prefix; only the open tab is read, after an HR check in
  its service. /settings pages its own history. The 50 / 100 record caps no longer apply on these
  screens.
- Resolutions: one numbered list per tab. The needs-proposal queue is computed from current
  balances, so it has no anchor: it never reports newer records and later pages can shift.
  Declined proposals stay cards (newest first, no sorting).
- Payroll records, work requests (own, and all for HR) and Notifications are numbered too.
  The approval queue of work requests
  on /approvals is numbered under the `w` prefix. Notifications has no sorting (newest first); its unread count covers every page.
  Leave/work conflicts and the identity change queue stay unpaged.
