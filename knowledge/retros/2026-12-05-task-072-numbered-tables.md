# Retro — TASK-072 numbered tables (awaiting validation)

- TanStack Table v9 has a new API (`useTable`, `tableFeatures`); read the skills in its package.
- Cells are called as functions, not mounted through FlexRender, so buttons keep focus.
- The e2e server is a production build: a development-only page returns 404 there.

## Backlog

- `listAuditPage`, `listResolutionEventsPage` and `resolveCursor` no longer have screen callers.
- The `cursor` / `pageSize` fields of the list-filter parsers are unused by the screens.
- Five unit tests (cancel, notifications) and `cancel-request.spec.ts` fail on days with no working day.

## Validation (2026-12-05, by the implementing session: not independent)

AC1–AC5 pass. Typecheck and lint (excluding `.claude/**`) clean. Unit: 2303 passed, 5 failed,
1 expected fail, 1 skipped. E2E: 408 passed, 1 failed, 1 skipped. The failures are in cancel and
notification tests and come from running on a Saturday. Benchmark figures are from the apply run.
Signed off by the Product Owner 2026-12-05 and marked Done. No independent validation was run.
