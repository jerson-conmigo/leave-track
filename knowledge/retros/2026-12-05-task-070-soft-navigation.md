# Retro — TASK-070 navigation without full reloads (awaiting validation)

Product Owner chose react-hook-form with router navigation (not next/form). Spinner on forms only.
Code was written before the browser tests (the test port was busy); the tests were then run against
the previous components: 4 of 5 failed there, all pass now. "Records per page" keeps its Show button
until TASK-072. The pager and "Clear filters" links are unchanged.

## Independent review: sent back, then fixed

- Fields could disagree with the results (Back after a page-size change; "Clear filters" with
  nothing applied; a value the server ignores): the fields now reset on every address change and on
  Clear. The picker names its choice before the page is ready.
- TASK-077: no message while a segment is emptied in the box; the End box's `max` stops at 2999.
- TASK-080: the calendar's `Chevron` is defined outside the component.
- Backlog: an edit made while results are loading is overwritten when they arrive; a few quick
  presses of Apply send several requests.

## Seen on Saturday 2026-12-05 (not part of these tasks)

Five unit tests (cancel, notifications) and one browser test (`cancel-request.spec.ts`, "leave that
has started") fail when TODAY or the chosen range has no working day.

## Short validation, 2026-12-05

17 unit tests, 21 browser tests (3 viewports), typecheck and lint (excluding `.claude/`) passed.
Backlog: `npm run lint` also lints leftover agent worktrees under `.claude/worktrees/` and fails;
ignore `.claude/**` in the ESLint config or remove the worktrees.
