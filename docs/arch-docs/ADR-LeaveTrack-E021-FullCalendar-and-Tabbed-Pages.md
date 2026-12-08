# ADR-LeaveTrack-E021 — FullCalendar, URL-driven Tabs and the Role-themed Shell

**Status:** Accepted for implementation (TASK-083, 2026-12-08). **Amends** ADR-E016 (the month
grid is rendered by FullCalendar; the data, scope and privacy rules there are unchanged).

## Decision

- **Calendar:** `@fullcalendar/react` (v6, pinned) renders the month grid (≥ `md`) and the list
  (phones; `?layout=` still overrides). It is a client component loaded with `next/dynamic`. The
  server still builds the view (`loadCalendar`): scope from the session, enforced again in SQL,
  Philippine dates, approved and pending only, never a reason or note. Events are all-day
  `YYYY-MM-DD` strings with `timeZone: "UTC"`, so no offset can move a day. `month` and `day`
  stay in the URL.
- **Tabs:** shadcn Tabs (`components/ui/tabs.tsx`) wrapped by `UrlTabs`, which owns `?tab=`. The
  server reads the allowlisted value and renders and queries **only the open tab**; changing tab
  drops the other tab's paging parameters, so a refresh, Back and a shared link all land on the same
  tab at page 1.
- **Audit filters** apply on change (`SoftForm` `auto`: selects at once, dates once complete,
  debounced, `replace` navigation). Opt-in per form; other lists keep Apply filters.
- **Shell:** the logo tile takes the signed-in role's colour (`ROLE_ACCENT`); public pages keep
  the fixed brand colour. The header adds a breadcrumb, a role badge with today's date (PHT),
  quick actions (New request; Approvals with a pending count) and a balance chip, all scoped by
  the session and hidden when `canRequest` is false.

## Consequences

- FullCalendar's keyboard and screen-reader support is weaker than a table: list view stays
  available and is the phone default.
- `style-src 'unsafe-inline'` (ADR-E019) already covers FullCalendar's injected styles; no script
  change.
