# Retro — TASK-048 Analytics and balance graphs (2026-12-02)

**Built:** `/analytics` (read-only): leave days by month (stacked by type), balance at the end of
each month, and leave days by person — Recharts, pinned. Scope is decided in SQL from the acting
user's own row (me / team / org); a **Person** picker narrows to one named person inside the scope
(`?person=` can only narrow). ADR-LeaveTrack-E015; ARCH D17 changed from inline SVG to Recharts
(2026-12-02, at the Product Owner's request, after "whose leave is this?" came up in review).

**Went well:** one scenario run against BOTH stores (PGlite and memory) found a real parity bug (an
inactive actor was refused by memory but not by SQL) and proved AC3 against an independent ledger
sum, per person. The 320px sweep caught the chart's first-paint overflow and a keyboard-focus trap
inside Recharts' SVG before anyone saw them. See `knowledge/patterns/recharts-in-nextjs.md`.

**Process note:** the first version was aggregates-only (a deliberate privacy choice) and review
showed it left managers/HR guessing whose leave they saw — name the people in scope up front.

## Backlog

- Usage is counted in the month a leave **starts**; a leave spanning two months is not split.
- The by-person chart draws at most 20 people (the table lists everyone); no search in the picker
  for very large organisations (a native select with every name).
- Unpaid leave is not charted (no ledger rows). If wanted, it needs a second, non-ledger source
  and a clear label.
- Tooltips need a pointer or touch; keyboard and screen-reader users read the tables (the chart is
  one described image with its keyboard layer off).
- The real-Supabase e2e (`e2e-supabase/`) doesn't open `/analytics`; the Postgres store was checked
  through the real postgres.js driver on the local stack once (not a permanent test).
- Several older specs build request dates with `daysFromToday(n)` / `d(n)`; two failed on a day when
  an offset landed on a weekend (fixed in `cancel.test.ts` and `cancel-request.spec.ts`). Audit the
  rest for single-day requests that can fall on a Saturday or Sunday.
