# ADR-LeaveTrack-E015 — Analytics and Balance Graphs

**Status:** Accepted (TASK-048, 2026-12-02) · **Stories:** US-21 · **BR-15** · Builds on ADR-E006
(the balance ledger "feeds … analytics"), ARCH D17 (charts use Recharts — amended below)

## Context

People want to see leave taken by type and month and how balances move — an employee for
themselves, a manager for their team, HR for the organisation — without anyone seeing more than
their role allows. Every balance change already writes an append-only `balance_ledger` row
(ADR-E006), so the ledger is the one source of truth; nothing else may feed a figure.

## Decision

- **A read-only `/analytics` page** open to every signed-in role, backed by its own port
  (`lib/analytics/`, Postgres + memory stores) — no change to `LeaveRepository`, no schema change,
  no API route.
- **Scope is decided in SQL from the acting user's own row.** The store receives only
  `(actorId, scope, year)` and builds one `allowed` set that every query joins: `me` = the actor
  (active); `team` = users whose `manager_id` is the actor (a manager or HR Admin); `org` =
  everyone (an active HR Admin). An actor who isn't entitled to the requested scope gets nothing
  back. The service picks the view from the ROLE (Employee `me`; Manager `team` or `me`; HR Admin
  `org` or `me`); `?view=` only chooses among what the role may open and otherwise falls back to
  the role's default. No person id ever comes from the client. Deactivated people stay in
  historical figures.
- **What a figure is.**
  - *Leave taken* = −(sum of `delta`) over `approval` and `cancellation` rows (a cancellation
    credits the days back, so cancelled leave nets to zero), grouped by leave type and by the
    month the leave **starts** (`leave_requests.start_date`, joined through `leave_request_id`),
    so a request's approval and its reversal always land in the same month.
  - *Balance at the end of a month* = the sum of every ledger `delta` before the next month starts.
    The opening row's delta is the opening balance, so this equals the ledger's `balance_after`
    and does not depend on the order of rows written in the same instant. Months that haven't
    ended yet are left out. Totals are over the whole view (not per person).
  - All sums are `numeric` in SQL and exact to two decimals; the memory store sums integer
    hundredths, and the two stores are tested against each other and against an independent sum
    of the ledger (AC3).
  - **Not charted:** Unpaid leave. It never changes a balance, so it has no ledger rows; showing
    it would mean a second source. The page says so. `recovery`, `conversion`, `accrual`, `opening`
    and `compensation` rows move the balance trend but are not "leave taken".
- **Whose leave: names, never anonymous.** A manager or HR Admin always sees WHO the figures are
  about. A **Person** picker (a plain GET form, by name) narrows both charts to one person inside
  the view; the titles then name them. A **Leave days by person** chart (and table of full names)
  shows each person's year split by leave type; the monthly chart's tooltip lists who took leave
  that month. The store returns per-person rows and the list of members (`members`) of the
  viewer's scope only. `?person=` can only NARROW: the SQL ignores an id that isn't in
  `allowed_all` (the scope), so editing the address never reveals or probes anyone outside it.
  Names come from the viewer's own scope; ids never appear in text alternatives.
- **Charts use Recharts** (amends ARCH D17, which said inline SVG; decided 2026-12-02 for tooltips
  and the per-person views). Pinned exactly (`recharts` 3.11.0, `react-is` 19.3.1 to match React);
  the charts are client components, loaded on `/analytics` only. Each chart is ONE described image
  (`role="img"`, `aria-labelledby` the title, `aria-describedby` a plain-language summary that
  includes names) with Recharts' own keyboard layer off, followed by tables holding every number —
  the tooltip is a convenience, never the only way to read a value. Width is 100% of the card
  (fixed heights), so 320px needs no scrolling. Leave types use the existing `--leave-*` tokens
  (light and dark) AND an icon, a name and — in the line chart — a distinct marker shape, so
  nothing relies on colour alone.
- **The scope moved to `lib/scope/` (TASK-049)** so the Leave calendar shares it: the SQL text is
  unchanged (byte-identical, checked), the labels and role map are re-exported from here.
- **Calendar year** (D3): a year selector, defaulting to the current UTC year.

## Consequences

- Positive: one query set, one scope rule, provable per role; no new dependency; works without JS.
- Negative: usage by month is by leave start date, so a long leave is counted in the month it
  starts; unpaid leave is absent; a new dependency (Recharts and its transitive packages) and
  client-side chart code; the by-person chart draws at most 20 people (the table lists all).
- Follow-ups: any further per-person view must reuse the same `allowed_all` / `allowed` sets.
