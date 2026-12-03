# Postgres guards and backfills (learned in TASK-059)

## A BEFORE INSERT trigger sees the proposed row of an upsert

In `insert … on conflict … do update`, BEFORE INSERT row triggers run on the **proposed insert
row before the conflict is detected**. A floor trigger (`balance >= 0`) therefore refuses
`values (…, 0 - $days) on conflict do update set balance = balance - $days` even when the row
exists and the update alone would be fine.

- When a guard trigger exists, decrement with a plain guarded `update … where balance >= $n`
  (row-locked, single statement) and treat "no row returned" as the refusal.
- See `createPostgresDecideStore` (non-accruing branch) and `leave_balances_non_accruing_floor`.

## Link an append-only table without an UPDATE

To add a derived reference to rows of an append-only table (its trigger refuses UPDATE), add a
**stored generated column** with the foreign key:

```sql
alter table balance_ledger add column work_request_id uuid
  generated always as (case when source = 'compensation'
    then substring(source_key from 14)::uuid end) stored
  references work_requests (id) on delete restrict;
```

- Adding it computes existing rows without firing row triggers, so append-only protection is never
  disabled, and the link can never disagree with its source column.
- A malformed value fails the cast and an unknown id fails the foreign key: the migration stops.
- Generated columns are computed **after** BEFORE triggers — a trigger that needs the value must
  be AFTER INSERT (raising there still aborts the statement).
- A migration file runs as one transaction (PGlite `exec` and the Supabase CLI): a failing check
  leaves nothing applied — `tests/db/cto-integrity-migration.test.ts` proves it.

## Re-check under a lock: insert first, then lock

For "sum of pending + this one ≤ balance" at submission, insert the new row, then
`select … for update` the balance row, then re-sum. A concurrent submission waits on the lock and
its next statement sees the committed row. Taking the balance lock **before** the insert can
deadlock against an approval that holds the request row and waits for the balance row — keep
request-level locks before balance-row locks (ADR-LeaveTrack-E009, TASK-059 amendment).

## A rule across two tables: lock per owner, then check (TASK-060)

An exclusion constraint can't span tables. For "a day can't be both leave and claimed work", a
`before insert` trigger on EACH table takes the same `pg_advisory_xact_lock(hashtext('user-dates:'
|| user_id))` and only then reads the other table: of two concurrent inserts for one employee, the
second waits and its next statement sees the first's committed row. Give the service a friendly
pre-check with the specific message; map the trigger's constraint name in `lib/db/errors.ts`; mirror
it in the memory store with the same name. Prove the logic on PGlite with the pre-checks bypassed;
the lock itself needs real Postgres.

## Never edit a migration once it may have run anywhere (TASK-040)

A local database applied `20261219000000_hr_settings.sql` mid-task; the file was then edited to add
a column, so that database lacked it and the settings page failed on `column c.seq does not exist`
(tests passed: they always build from the current files). Rule: once a migration file exists in
a shared tree, treat it as applied — put any change in a NEW migration (`20261220000000_…`), and
check a real local database (`supabase migration up`) before handing over, not only PGlite.

## JSON parameters and the `postgres` driver (TASK-045)

- Pass JSON as text and cast twice: `$1::text::jsonb` with `JSON.stringify(value)`. A plain
  `$1::jsonb` makes the `postgres` driver JSON-encode the string again, so the row holds a jsonb
  **string** — PGlite parses it, so unit tests pass while production data is wrong. Add a
  `jsonb_typeof(col) = 'object'` check where the shape matters.
- Pass bytea as a `Buffer` (`Buffer.from(uint8array)`).
- `UPDATE OF col` triggers fire only for columns named in the SET list — not for a column a
  BEFORE trigger derives. List the source columns too (users_admin_audit: first_name, last_name).
- Verify provider behaviour on the real local stack before relying on a setting: Supabase's
  `double_confirm_changes` did not require both links on gotrue v2.198.

## Keyset pagination (TASK-050)

- Order by `(ts desc, id asc)` and compare exactly that way; add the redundant `ts <= $cursor` so the
  index can range-scan. Ask for `size + 1` rows to know whether a next page exists.
- Produce the cursor time in SQL with microseconds (`to_char(… 'US')`); never round-trip it through a
  JavaScript `Date`.
- Supporting reads for a page (balances, pending sums) must cover everything about the people on it,
  not only the page's rows.
- A literal in the query (`status = 'pending'`) lets a partial index match.
- Measure with a rolled-back load plus `ANALYZE` before adding an index. ADR-LeaveTrack-E017.
- Paging changes what existing counts mean: re-read every "N records" label on a paged screen.
- Validate dates against what the DATABASE accepts (no year 0), not only the ISO format.
