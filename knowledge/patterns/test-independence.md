# Tests must not depend on each other (learned in TASK-079)

Vitest runs tests in file order by default, so a test that leans on an earlier one passes every
day and fails the moment the order changes (`vitest run --sequence.shuffle --sequence.seed=N`).

- **Shared in-memory store:** `mockDb` lives for the whole file. Call `resetMockDb()` in
  `beforeEach` so every test starts from the seed, and let a test that needs "already decided"
  make that first decision itself (see `tests/leave-requests/decision-route.test.ts`).
- **Never assert on what the previous test left behind** (a module variable filled by test A and
  read by test B). Build the state inside the test that needs it.
- **A deliberate chain is allowed, but must say so:** when a test only means something right after
  another (the PGlite "closed before the next test starts" checks), give that `describe` the option
  `{ shuffle: false }` and a comment explaining why. The rest of the file still shuffles.
- Hook order is a stack: `afterEach` hooks run in reverse order of registration.
- Check a change like this with many seeds, not one: the two files in this task failed on seeds 75,
  1, 2 and 3 and on no other file in the suite.
