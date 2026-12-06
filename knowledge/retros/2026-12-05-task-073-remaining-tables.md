# TASK-073 — remaining tables (apply, 2026-12-05)

Backlog (not blocking):

- /settings still reads the 50-row history in getHrSettings and discards it.
- Pages set `TableNav.defaultDir` by hand, repeating `DEFAULT_DIR` in lib/pagination/offset.ts.
- No desktop browser test with data for Resolutions, Payroll, work requests or Notifications.
- Unpaged list methods remain for pickers, actions and the API.
- The 200 ms benchmark (tests/bench) does not cover the TASK-073 lists.
- Cancel / notification tests fail on days with no working day (seen on a Saturday).

## Validation (2026-12-05, by the implementing session: not independent)

AC1–AC3 pass. Typecheck, lint (excluding `.claude/**`), formatting clean. Unit: 2323 passed,
5 failed, 1 expected fail, 1 skipped. E2E: 409 passed, 1 failed, 1 skipped. Failures are the
Saturday cancel / notification tests. Fixed during validation: work approval queue paged; desktop
column headers lined up; one URL assertion updated.
Signed off by the Product Owner 2026-12-05 and marked Done; no independent validation was run.
/profile "Your change requests" stays unpaged (accepted at sign-off).
