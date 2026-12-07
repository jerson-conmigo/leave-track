# TASK-069 retro — page-specific loading states

## What went well

- Shared pieces (`components/skeletons/`) plus a 3–10 line `loading.tsx` per page; no change to
  `Skeleton`, `PageHeader` or `Button`.
- A guard test fails when a page has no loading layout or a layout names the wrong page.
- Side-by-side captures of skeleton vs real page for ALL pages found what a two-page check missed.

## Backlog (deferred, not blocking)

- **No desktop e2e project in playwright.config.ts.** The loading spec sets a 1280 px viewport
  itself; the 320 px and landscape projects don't run it.
- **Data-dependent shapes.** Skeletons show the populated layout; a demo user with no data (an
  empty notifications list is one short card) sees a taller skeleton than the page. Phone audit,
  calendar, payroll and settings are 0.77–1.2 of the real height, not exact.
- **Visual comparison is by eye** (screenshots, light and dark); there is no automated pixel check.
- **Button / dialog pending states were reviewed, not changed:** all 41 spinners are `aria-hidden`
  and every pending button is disabled. Labels are ad hoc ("Saving…", "Sending…"); unifying them
  belongs with TASK-074 (design system consistency).
- **Parent loading file wins:** any future page nested under a route that has its own loading file
  needs the same address check as `requests/loading.tsx` (see the pattern note).
- Product Owner sign-off still required before Done (umbrella TASK-067 never auto-Done).
