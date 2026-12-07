# Loading skeletons that match the page (TASK-069)

- One `loading.tsx` per page folder under `app/(app)/`, each a few lines composing pieces from
  `components/skeletons/`. The parent `app/(app)/loading.tsx` stays as the fallback.
- `PageLoading` is the ONLY place with `role="status"`, `aria-busy` and the hidden "Loading…".
  Every skeleton block is `aria-hidden`, so a screen reader hears one announcement per page.
- Size the placeholders from the real components (PageHeader, filter card, table row `h-[3.25rem]`,
  pager) so the swap does not move the page. Measured layout shift stays far under 0.1.
- Do not touch `Skeleton`, `PageHeader` or `Button`; add new pieces instead (many screens use them).
- Testing a skeleton: delay only the non-prefetch `_rsc` request (about 1.5 s), click the real
  navigation link, and read `layout-shift` entries. `/notifications` and `/profile` are reached
  from the header bell and the user menu, not the main nav.
- Filters and paging keep the old rows on screen (TASK-070): they must never show a skeleton.
- A guard test (`tests/loading`) fails when a page has no `loading.tsx`.

## Lessons from the first review (all pages, not two)

- A skeleton drawn from the page's imports looked right on the two pages checked and was wrong on
  most of the rest. Always compare skeleton and real page side by side for EVERY page, at phone
  AND desktop width: action rows, tab rows, second tables, centred `max-w-*` columns and the
  phone card lists were all missed the first time. Compare the screenshot heights too (target
  roughly 0.8 to 1.2 of the real page).
- Tables are a table from `md` up and a "Sort by / Order" row plus stacked cards below it: a
  skeleton needs both (`TableSkeleton`).
- Next shows the OUTERMOST loading file of a new route first. `/requests/new` sits inside
  `/requests`, so `requests/loading.tsx` picks the form skeleton by `usePathname()`. Each layout
  tags itself with `data-loading="<page>"` and the e2e test checks it is THIS page's layout;
  counting announcements alone could not tell the layouts apart.
- Pages whose real content depends on data (an empty notifications list is one short card) can't
  match in every state: the skeleton shows the populated shape.
