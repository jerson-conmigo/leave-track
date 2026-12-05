# Numbered tables (TASK-072 / TASK-073, ADR-LeaveTrack-E018)

- One list = a sort allowlist and default direction in `lib/pagination/offset.ts`, a `*Table`
  method built on `lib/data/numbered.ts` (memory: `lib/data/mock/numbered.ts`), and on the page:
  `TableNotices`, `SortControl`, `SortableTable` (desktop) + cards (phone), `TablePagination`.
- Several lists on one page: give each a prefix, and put the others' view in each `TableNav.params`.
  The address then gains their anchors, so URL assertions in e2e tests change.
- Anything a dialog needs from the whole list (managers, existing ids) is read separately.
