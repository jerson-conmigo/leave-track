# TASK-079 retro — order-dependent unit tests

## What happened

- Shuffled runs (`--sequence.shuffle --sequence.seed=N`) failed on seeds 75, 1, 2 and 3, always and
  only in `tests/leave-requests/decision-route.test.ts` and `tests/db/pglite-lifecycle.test.ts`.
- decision-route: tests shared the in-memory store, and "409 again" relied on the "200 approve" test
  having decided request 4 first. Fixed with `resetMockDb()` in `beforeEach`; the 409 test now makes
  its own first decision.
- pglite-lifecycle: four tests are a deliberate chain (open a database, then check it was closed
  before the next test). Fixed by declaring that: `{ shuffle: false }` on that one `describe`, with a
  comment. All four tests and every assertion are unchanged.
- No production code changed. No test skipped or removed (2366 tests; the same 1 skipped and
  1 expected-fail as before).

## Evidence

- The two files: 0 failures across 51 shuffled seeds (1–50 and 75).
- Whole suite shuffled: 23 of 24 seeds passed (1–20 and 75, plus seed 6 re-run several times).
- Both fixes were checked to still catch bugs: breaking `closeAfterEachTest` fails the two chain
  tests; disabling the "already decided" check in `memory-store.ts` fails the 409 test. Both were
  reverted.

## Backlog / open

- **One unexplained failure.** The first whole-suite run on seed 6 failed 12 tests in 11 files that
  this task did not touch (accrual, work-requests, photos, scope, …). The error text was not kept.
  Seed 6 passed on every rerun, including with extra CPU load, and 20 other seeds passed. Possibly
  a rare timing problem under load in the PGlite-heavy files; not proven. If it appears again, keep
  the full log before re-running.
- **No shuffled run in CI.** The normal run uses a fixed order, so this class of bug returns
  silently. Adding a periodic `--sequence.shuffle` job is a sensible follow-up (not in this task's
  acceptance criteria).
- Independent validation and Product Owner sign-off still required before Done.
