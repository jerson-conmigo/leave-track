import type { PGlite } from "@electric-sql/pglite";
import { describe, expect, it } from "vitest";
import { LEAVE_TYPE_IDS, USER_IDS } from "@/lib/data/mock/fixtures";
import { closeAfterEachTest, MIGRATION_FILES, MIGRATIONS, migratedDb, seedFor } from "./helpers";

/**
 * TASK-059 (D1) — migration 20261217000000_cto_integrity.sql against PRE-EXISTING data:
 * valid compensation rows get their work_request_id (derived from source_key, no UPDATE — the
 * ledger's append-only trigger is never disabled); any row that can't be safely matched, or a
 * CTO balance already below zero, stops the migration and NOTHING of it is applied.
 */
const FILE = "20261217000000_cto_integrity.sql";
const { ana, ben, carla } = USER_IDS;
const { CTO, Vacation } = LEAVE_TYPE_IDS;
const W = "7000000a-0000-4000-8000-0000000000ab";
const track = closeAfterEachTest();

async function before(): Promise<PGlite> {
  const db = track(await migratedDb({ upTo: FILE }));
  await db.exec(seedFor(FILE));
  return db;
}
const migrate = (db: PGlite) => db.exec(MIGRATIONS[MIGRATION_FILES.indexOf(FILE)]!);

/** A work request as TASK-038 left it (columns as of 20261215/20261216). */
async function workRequest(
  db: PGlite,
  opts: { status?: string; compensation?: string; user?: string; ctoDays?: number | null } = {},
) {
  const status = opts.status ?? "approved";
  const compensation = opts.compensation ?? "cto";
  const decided = status === "approved" || status === "rejected";
  await db.query(
    `insert into work_requests
       (id, user_id, work_date, classification, hours, compensation, reason, status,
        decided_by, decided_at, cto_days)
     values ($1, $2, '2027-03-13', 'rest_day', 8, $3, 'Release', $4, $5, $6, $7)`,
    [
      W,
      opts.user ?? ana,
      compensation,
      status,
      decided ? (opts.user === ben ? carla : ben) : null, // never self-decided
      decided ? new Date().toISOString() : null,
      opts.ctoDays !== undefined
        ? opts.ctoDays
        : status === "approved" && compensation === "cto"
          ? 1
          : null,
    ],
  );
}

/** A compensation ledger row written the TASK-038 way (no work_request_id column yet). */
async function compensationRow(
  db: PGlite,
  opts: { key?: string; delta?: number; type?: string } = {},
) {
  await db.query(
    `insert into balance_ledger (user_id, leave_type_id, delta, balance_after, source, source_key)
     values ($1, $2, $3, $3, 'compensation', $4)`,
    [ana, opts.type ?? CTO, opts.delta ?? 1, opts.key ?? `compensation:${W}`],
  );
}

async function hasLinkColumn(db: PGlite) {
  return (
    await db.query(
      `select 1 from information_schema.columns
        where table_name = 'balance_ledger' and column_name = 'work_request_id'`,
    )
  ).rows.length;
}

describe("TASK-059 migration — backfill of existing compensation rows (D1)", () => {
  it("links a valid existing credit to its work request; every other ledger column is untouched", async () => {
    const db = await before();
    await workRequest(db);
    await compensationRow(db);
    const ledgerBefore = (await db.query(`select * from balance_ledger order by id`)).rows;

    await migrate(db);

    const after = (
      await db.query<Record<string, unknown>>(`select * from balance_ledger order by id`)
    ).rows;
    expect(after.map(({ work_request_id: _w, ...rest }) => rest)).toEqual(ledgerBefore);
    expect(
      after.filter((r) => r.work_request_id !== null).map((r) => [r.source, r.work_request_id]),
    ).toEqual([["compensation", W]]);
  });

  // Each case leaves the database exactly as before: the migration is one transaction.
  it.each<[string, (db: PGlite) => Promise<void>, RegExp]>([
    [
      "a credit for a pending request",
      async (db) => {
        await workRequest(db, { status: "pending" });
        await compensationRow(db);
      },
      /don't match an approved CTO work request: .*work request is pending/,
    ],
    [
      "a credit for a cash request",
      async (db) => {
        await workRequest(db, { compensation: "cash" });
        await compensationRow(db);
      },
      /work request is not CTO/,
    ],
    [
      "a credit for another employee's request",
      async (db) => {
        await workRequest(db, { user: ben });
        await compensationRow(db);
      },
      /belongs to another employee/,
    ],
    [
      "a credit whose amount differs from cto_days",
      async (db) => {
        await workRequest(db);
        await compensationRow(db, { delta: 2 });
      },
      /delta 2\.00 <> cto_days 1\.00/,
    ],
    [
      "a credit on an accruing leave type",
      async (db) => {
        await workRequest(db);
        await compensationRow(db, { type: Vacation });
      },
      /leave type accrues/,
    ],
    [
      "a credit whose key names no work request",
      async (db) => {
        await compensationRow(db, { key: "compensation:7000000a-0000-4000-8000-0000000000ff" });
      },
      /foreign key/,
    ],
    [
      "a credit with a malformed key",
      async (db) => {
        await compensationRow(db, { key: "compensation:not-a-uuid" });
      },
      /invalid input syntax for type uuid/,
    ],
    [
      "a CTO balance that is already negative",
      async (db) => {
        await db.query(
          `insert into leave_balances (user_id, leave_type_id, balance) values ($1, $2, -1)`,
          [ana, CTO],
        );
      },
      /negative non-accruing \(CTO\) balances must be resolved first/,
    ],
  ])("fails loudly on %s, and applies nothing", async (_case, setup, message) => {
    const db = await before();
    await setup(db);
    await expect(migrate(db)).rejects.toThrow(message);
    expect(await hasLinkColumn(db)).toBe(0);
    expect(
      (
        await db.query(
          `select 1 from pg_trigger where tgname in
             ('leave_balances_non_accruing_floor', 'balance_ledger_compensation_valid')`,
        )
      ).rows,
    ).toEqual([]);
  });
});
