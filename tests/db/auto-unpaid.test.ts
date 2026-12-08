import { describe, expect, it } from "vitest";
import { USER_IDS } from "@/lib/data/mock/fixtures";
import {
  closeAfterEachTest,
  createTestDb,
  migratedDb,
  MIGRATION_FILES,
  MIGRATIONS,
  seedFor,
} from "./helpers";

/**
 * TASK-084 — the database side of "over-balance days are unpaid": a balance is never negative, a
 * request's unpaid days are fixed and bounded, the resolution tables are gone, and the migration
 * brings an existing database along (backfill, negative balances to 0).
 */
const track = closeAfterEachTest();
const MIGRATION = "20261229000000_auto_unpaid.sql";
const SAM = USER_IDS.sam;
const VACATION = "10000000-0000-4000-8000-000000000001";
const SAMS_REQUEST = "20000000-0000-4000-8000-000000000007";

describe("TASK-084 constraints (latest schema)", () => {
  it("refuses a negative balance", async () => {
    const { db } = await createTestDb();
    track(db);
    await expect(
      db.query(
        `update leave_balances set balance = -0.25 where user_id = $1 and leave_type_id = $2`,
        [SAM, VACATION],
      ),
    ).rejects.toMatchObject({ code: "23514", constraint: "leave_balances_non_negative" });
  });

  it("bounds unpaid days by the request's days, and fixes them after submission", async () => {
    const { db } = await createTestDb();
    track(db);
    // The seed records Sam's 1.25 unpaid days.
    const seeded = await db.query<{ u: string }>(
      `select unpaid_days::text u from leave_requests where id = $1`,
      [SAMS_REQUEST],
    );
    expect(Number(seeded.rows[0]!.u)).toBe(1.25);
    // Not changeable without the submission transaction's own marker …
    await expect(
      db.query(`update leave_requests set unpaid_days = 0 where id = $1`, [SAMS_REQUEST]),
    ).rejects.toMatchObject({ constraint: "leave_requests_unpaid_days_fixed" });
    // … and never more than the request's days.
    await db.query(`select set_config('leavetrack.unpaid_init', $1, false)`, [SAMS_REQUEST]);
    await expect(
      db.query(`update leave_requests set unpaid_days = 6 where id = $1`, [SAMS_REQUEST]),
    ).rejects.toMatchObject({ constraint: "leave_requests_unpaid_days_range" });
  });

  it("the resolution tables and function are gone", async () => {
    const { db } = await createTestDb();
    track(db);
    const left = await db.query<{ n: string }>(
      `select table_name n from information_schema.tables
        where table_schema = 'public' and table_name like 'balance\\_re%'`,
    );
    expect(left.rows).toEqual([]);
  });
});

describe("TASK-084 migration on an existing database", () => {
  it("backfills pending requests oldest first and brings negative balances to 0 with a ledger row", async () => {
    const db = track(await migratedDb({ upTo: MIGRATION }));
    await db.exec(seedFor(MIGRATION));
    // An approval that overdrew Sam's balance (the old behaviour): 3.75 − 5.
    await db.query(
      `update leave_balances set balance = -1.25 where user_id = $1 and leave_type_id = $2`,
      [SAM, VACATION],
    );

    await db.exec(MIGRATIONS[MIGRATION_FILES.indexOf(MIGRATION)]!);

    const balance = await db.query<{ b: string }>(
      `select balance::text b from leave_balances where user_id = $1 and leave_type_id = $2`,
      [SAM, VACATION],
    );
    expect(Number(balance.rows[0]!.b)).toBe(0);
    const ledger = await db.query<{ source: string; delta: string }>(
      `select source, delta::text from balance_ledger
        where user_id = $1 and leave_type_id = $2 and source = 'conversion'`,
      [SAM, VACATION],
    );
    expect(ledger.rows.map((r) => Number(r.delta))).toEqual([1.25]);
    // Sam's pending 5 days no longer fit in a 0 balance: all 5 are unpaid. Ana's 11 still fit 11.25.
    const unpaid = await db.query<{ id: string; u: string }>(
      `select id, unpaid_days::text u from leave_requests
        where id in ($1, '20000000-0000-4000-8000-000000000001')`,
      [SAMS_REQUEST],
    );
    const byId = Object.fromEntries(unpaid.rows.map((r) => [r.id, Number(r.u)]));
    expect(byId[SAMS_REQUEST]).toBe(5);
    expect(byId["20000000-0000-4000-8000-000000000001"]).toBe(0);
  });
});
