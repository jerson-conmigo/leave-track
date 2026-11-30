import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { PGlite, type Transaction } from "@electric-sql/pglite";
import { btree_gist } from "@electric-sql/pglite/contrib/btree_gist";
import { afterEach } from "vitest";
import type { SqlClient } from "@/lib/db/sql";

const root = path.resolve(import.meta.dirname, "../..");
const migrationsDir = path.join(root, "supabase/migrations");

/** Every migration, in filename (timestamp) order — new files are picked up automatically. */
export const MIGRATION_FILES = readdirSync(migrationsDir)
  .filter((f) => f.endsWith(".sql"))
  .sort();
export const MIGRATIONS = MIGRATION_FILES.map((f) =>
  readFileSync(path.join(migrationsDir, f), "utf8"),
);
export const SEED = readFileSync(path.join(root, "supabase/seed.sql"), "utf8");

/**
 * TASK-039: the seed for a database migrated only up to `upTo` (exclusive) — for migration
 * tests that load data BEFORE leave_policies became leave_policy_versions. Swaps the marked
 * policies CTE for the pre-TASK-039 insert; identical to SEED for any later schema.
 */
const POLICY_VERSIONS_MIGRATION = "20261213000000_policy_versions.sql";
const BUSINESS_DAYS_MIGRATION = "20261214000000_business_days.sql";
/** The seed's request insert as it was before TASK-038 (no stored day count). */
const LEGACY_REQUESTS_INSERT = `insert into public.leave_requests
  (id, user_id, leave_type_id, start_date, end_date, reason, status, decided_by, decided_at, decision_reason, created_at)
values
  ('20000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000101', '10000000-0000-4000-8000-000000000001', '2026-12-21', '2026-12-31', 'Year-end holiday with family', 'pending',  null, null, null, '2026-11-18T09:12:00Z'),
  ('20000000-0000-4000-8000-000000000002', '00000000-0000-4000-8000-000000000101', '10000000-0000-4000-8000-000000000002', '2026-10-06', '2026-10-07', 'Flu',                          'approved', '00000000-0000-4000-8000-000000000011', '2026-10-06T10:02:00Z', null, '2026-10-06T07:40:00Z'),
  ('20000000-0000-4000-8000-000000000003', '00000000-0000-4000-8000-000000000101', '10000000-0000-4000-8000-000000000001', '2026-08-10', '2026-08-14', 'Summer trip',                  'approved', '00000000-0000-4000-8000-000000000011', '2026-07-21T08:15:00Z', null, '2026-07-20T14:30:00Z'),
  ('20000000-0000-4000-8000-000000000004', '00000000-0000-4000-8000-000000000102', '10000000-0000-4000-8000-000000000001', '2026-12-01', '2026-12-05', 'Visiting parents',             'pending',  null, null, null, '2026-11-19T11:05:00Z'),
  ('20000000-0000-4000-8000-000000000005', '00000000-0000-4000-8000-000000000102', '10000000-0000-4000-8000-000000000003', '2026-11-30', '2026-11-30', 'Moving apartments',            'pending',  null, null, null, '2026-11-20T16:45:00Z'),
  ('20000000-0000-4000-8000-000000000006', '00000000-0000-4000-8000-000000000103', '10000000-0000-4000-8000-000000000001', '2026-11-16', '2026-11-20', 'Conference + rest days',       'rejected', '00000000-0000-4000-8000-000000000011', '2026-11-03T09:00:00Z', 'Overlaps the Q4 release freeze — please pick another week', '2026-11-02T13:20:00Z'),
  ('20000000-0000-4000-8000-000000000007', '00000000-0000-4000-8000-000000000104', '10000000-0000-4000-8000-000000000001', '2027-01-04', '2027-01-08', 'Ski week',                     'pending',  null, null, null, '2026-11-21T08:30:00Z'),
  ('20000000-0000-4000-8000-000000000008', '00000000-0000-4000-8000-000000000105', '10000000-0000-4000-8000-000000000002', '2026-11-19', '2026-11-19', 'Dentist appointment',          'approved', '00000000-0000-4000-8000-000000000012', '2026-11-19T08:10:00Z', null, '2026-11-19T06:55:00Z'),
  ('20000000-0000-4000-8000-000000000009', '00000000-0000-4000-8000-000000000106', '10000000-0000-4000-8000-000000000001', '2026-12-14', '2026-12-16', 'Long weekend',                 'pending',  null, null, null, '2026-11-22T10:00:00Z'),
  ('20000000-0000-4000-8000-000000000010', '00000000-0000-4000-8000-000000000011', '10000000-0000-4000-8000-000000000001', '2026-12-28', '2026-12-31', 'Holidays',                     'pending',  null, null, null, '2026-11-15T12:00:00Z')
on conflict (id) do nothing;`;
export function seedFor(upTo: string): string {
  let seed = SEED;
  // TASK-038: before leave_requests.days existed, the requests were inserted without it.
  if (upTo <= BUSINESS_DAYS_MIGRATION) {
    seed = seed.replace(/-- requests:begin[\s\S]*?-- requests:end/, LEGACY_REQUESTS_INSERT);
    seed = seed.replace(/-- holidays:begin[\s\S]*?-- holidays:end/, "");
  }
  // TASK-038 B: the CTO sample setting needs the confirmation rule of 20261216 (and its key's
  // range check from 20261215); older schemas don't get it.
  if (upTo <= "20261216000000_work_request_guards.sql") {
    seed = seed.replace(/-- cto:begin[\s\S]*?-- cto:end/, "");
  }
  if (upTo > POLICY_VERSIONS_MIGRATION) return seed;
  return seed.replace(
    /-- policies:begin[\s\S]*?-- policies:end/,
    `policies as (
  insert into public.leave_policies (user_id, leave_type_id, accrual_per_month)
  select user_id, '10000000-0000-4000-8000-000000000001'::uuid, 1.25 from b
  union all
  select user_id, '10000000-0000-4000-8000-000000000002'::uuid, 1.00 from b
  on conflict (user_id, leave_type_id) do nothing
  returning 1
)`,
  );
}

/**
 * Test seams for the setup-failure tests (tests/db/pglite-lifecycle.test.ts): `create`
 * builds the PGlite (so a test can observe it), `migrations` / `seed` replace the real SQL.
 */
type SetupOptions = { create?: () => PGlite; migrations?: readonly string[]; seed?: string };

/** Run `setup` on a new database; if it throws, close the database before rethrowing. */
async function built(db: PGlite, setup: (db: PGlite) => Promise<void>): Promise<PGlite> {
  try {
    await setup(db);
    return db;
  } catch (error) {
    await db.close().catch(() => {}); // never leak a half-built database (B30)
    throw error;
  }
}

/**
 * A fresh in-process Postgres with migrations applied (no seed). By default all of
 * them; `upTo` (exclusive) stops before the named file — for testing a migration
 * against pre-existing data. A failed migration closes the database before rethrowing.
 */
/**
 * TASK-027: insert HISTORICAL fixture rows (start dates in the past) the way supabase/seed.sql
 * does — the leave_requests_backdate_guard trigger's escape hatch, scoped to ONE transaction.
 * Test fixtures only; application code never sets it (pinned by request-integrity.test.ts).
 */
export async function asHistorical<T>(db: PGlite, fn: (tx: Transaction) => Promise<T>): Promise<T> {
  return db.transaction(async (tx) => {
    await tx.query(`select set_config('leavetrack.allow_backdated', 'on', true)`);
    return fn(tx);
  });
}

/** A PGlite with the extensions our migrations use (TASK-027: btree_gist for the overlap rule). */
export function newPGlite(): PGlite {
  return new PGlite({ extensions: { btree_gist } });
}

export async function migratedDb(opts: { upTo?: string } & SetupOptions = {}): Promise<PGlite> {
  const files = opts.migrations ? opts.migrations.map((_, i) => `injected-${i}`) : MIGRATION_FILES;
  const sql = opts.migrations ?? MIGRATIONS;
  return built(opts.create?.() ?? newPGlite(), async (db) => {
    for (const [i, file] of files.entries()) {
      if (opts.upTo && file >= opts.upTo) break;
      await db.exec(sql[i]!);
    }
  });
}

/** A fresh database with migrations + seed, exposed through the app's SqlClient port. */
export async function createTestDb(
  opts: SetupOptions = {},
): Promise<{ db: PGlite; sql: SqlClient }> {
  const db = await migratedDb(opts);
  await built(db, (d) => d.exec(opts.seed ?? SEED).then(() => {}));
  return { db, sql: pgliteClient(db) };
}

/**
 * Close every database opened during a test right after that test — pass, fail or
 * timeout (Vitest always runs afterEach). Call once at file (or describe) level:
 *
 *   const track = closeAfterEachTest();
 *   beforeEach(async () => { db = track((await createTestDb()).db); });
 *
 * Each test still gets its own fresh database; keeping them all until afterAll held
 * every one in memory for the whole file (B30). allSettled: one failing close never
 * leaves the others open; any close error is then reported, not swallowed.
 */
export function closeAfterEachTest(): <T extends PGlite>(db: T) => T {
  const open: PGlite[] = [];
  afterEach(() => closeAll(open.splice(0)));
  return (db) => {
    open.push(db);
    return db;
  };
}

/**
 * Close every database, waiting for all of them even if some fail, then report every
 * failure at once (AggregateError) — so one bad close never leaves the others open.
 */
export async function closeAll(dbs: readonly PGlite[]): Promise<void> {
  const results = await Promise.allSettled(dbs.map((db) => db.close()));
  const failed = results.filter((r): r is PromiseRejectedResult => r.status === "rejected");
  if (failed.length > 0) {
    throw new AggregateError(
      failed.map((f) => f.reason),
      `${failed.length} test database(s) failed to close`,
    );
  }
}

let savepointSeq = 0;

/** PGlite adapter for the SqlClient port (mirrors lib/db/postgres.ts). */
export function pgliteClient(db: PGlite | Transaction): SqlClient {
  return {
    async query(text, params = []) {
      return (await db.query(text, [...params])).rows as never[];
    },
    async transaction(fn) {
      if ("transaction" in db) return db.transaction((tx) => fn(pgliteClient(tx)));
      // Nested: emulate a SAVEPOINT exactly like postgres.js v4's nested `begin()`,
      // so a caught inner failure rolls back only the inner work (review TASK-011 #4).
      const name = `sp_${++savepointSeq}`;
      await db.exec(`savepoint ${name}`);
      try {
        const result = await fn(pgliteClient(db));
        await db.exec(`release savepoint ${name}`);
        return result;
      } catch (error) {
        await db.exec(`rollback to savepoint ${name}`);
        throw error;
      }
    },
  };
}
