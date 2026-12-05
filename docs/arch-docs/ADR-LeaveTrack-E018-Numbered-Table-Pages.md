# ADR-LeaveTrack-E018 — Numbered Table Pages and Server-side Sorting

**Status:** Accepted for implementation (TASK-072, 2026-12-05); awaiting independent validation and
Product Owner sign-off. **Replaces** the *screen* paging of ADR-E017 (Newest / Older). The API's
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
