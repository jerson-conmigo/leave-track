import type { PGlite } from "@electric-sql/pglite";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { isAppError } from "@/lib/api/errors";
import { USER_IDS } from "@/lib/data/mock/fixtures";
import { mockRepository } from "@/lib/data/mock/repository";
import { mockDb, resetMockDb } from "@/lib/data/mock/store";
import { createPostgresRepository } from "@/lib/data/postgres-repository";
import type { LeaveRepository } from "@/lib/data/repositories";
import { toAppError } from "@/lib/db/errors";
import { memoryHolidayStore } from "@/lib/holidays/memory-store";
import { createPostgresHolidayStore } from "@/lib/holidays/postgres-store";
import { addHoliday, removeHoliday } from "@/lib/holidays/service";
import type { HolidayStore } from "@/lib/holidays/store";
import { closeAfterEachTest, createTestDb } from "../db/helpers";
import { daysFromToday as d } from "../support/dates";

/**
 * TASK-038 (P-A1, P-A4) — the HR-managed holiday calendar on BOTH stores: HR only, one live
 * holiday per date, append-only history, removal only before the date.
 */
const { carla, ben, ana } = USER_IDS;
const HR = { userId: carla, role: "hr_admin" as const };

type Backend = { store: HolidayStore; repo: LeaveRepository };
let db: PGlite;
const track = closeAfterEachTest(); // B30

async function postgres(): Promise<Backend> {
  const made = await createTestDb();
  db = track(made.db);
  return { store: createPostgresHolidayStore(made.sql), repo: createPostgresRepository(made.sql) };
}
async function memory(): Promise<Backend> {
  resetMockDb();
  return { store: memoryHolidayStore, repo: mockRepository };
}
afterEach(() => resetMockDb());

async function failure(p: Promise<unknown>) {
  const e = await p.then(
    () => null,
    (err: unknown) => err,
  );
  expect(e, "expected a rejection").not.toBeNull();
  const known = isAppError(e) ? e : toAppError(e);
  return { code: known!.code, status: known!.status, message: known!.message };
}

describe.each<[string, () => Promise<Backend>]>([
  ["postgres", postgres],
  ["memory", memory],
])("%s store — holiday calendar", (_name, make) => {
  let b: Backend;
  beforeEach(async () => {
    b = await make();
  });
  const add = (
    input: Record<string, unknown>,
    who: { userId: string; role: "hr_admin" | "manager" | "employee" } = HR,
  ) =>
    addHoliday(
      who,
      { date: d(40), name: "Founders' Day", kind: "company", ...input },
      { store: b.store },
    );

  it("HR adds national (regular, special) and company holidays; the calendar lists who added each", async () => {
    await add({ date: d(40), kind: "regular", name: "Independence Day" });
    await add({ date: d(41), kind: "special_non_working", name: "Special day" });
    await add({ date: d(42), kind: "company", name: "Founders' Day" });
    const added = (await b.repo.listHolidays()).filter((h) => h.createdBy === carla);
    expect(added.map((h) => [h.date, h.kind, h.createdByName])).toEqual([
      [d(40), "regular", "Carla Diaz"],
      [d(41), "special_non_working", "Carla Diaz"],
      [d(42), "company", "Carla Diaz"],
    ]);
    // Seeded samples are listed as such (no creator).
    expect((await b.repo.listHolidays()).filter((h) => h.createdBy === null)).toHaveLength(3);
  });

  it("one live holiday per date (409); bad input is 400; only HR (403)", async () => {
    await add({});
    expect(await failure(add({ name: "Again" }))).toMatchObject({ code: "CONFLICT", status: 409 });
    expect(await failure(add({ kind: "bank" }))).toMatchObject({ status: 400 });
    expect(await failure(add({ name: "x" }))).toMatchObject({ status: 400 });
    expect(await failure(add({ date: "2027-02-30" }))).toMatchObject({ status: 400 });
    for (const who of [
      { userId: ben, role: "manager" as const },
      { userId: ana, role: "employee" as const },
    ]) {
      expect(await failure(add({ date: d(50) }, who))).toMatchObject({ status: 403 });
    }
  });

  it("removal only BEFORE the date; it stays listed; the date can then be added again", async () => {
    const { holiday } = await add({});
    await removeHoliday(HR, { id: holiday.id }, { store: b.store });
    const listed = (await b.repo.listHolidays()).find((h) => h.id === holiday.id)!;
    expect(listed).toMatchObject({ removedBy: carla, removedByName: "Carla Diaz" });
    expect(await failure(removeHoliday(HR, { id: holiday.id }, { store: b.store }))).toMatchObject({
      code: "CONFLICT",
    });
    await add({ name: "Re-added" }); // the date is free again
  });

  it("a holiday dated today (or earlier) can't be removed (409); an unknown id is 404", async () => {
    const today = d(0);
    // Seeded directly (HR can't add one dated in the past through the dialog by mistake-fixing).
    if (_name === "postgres") {
      await db.query(
        `insert into holidays (id, holiday_date, name, kind) values ($1, $2::date, 'Today', 'company')`,
        ["81000000-0000-4000-8000-000000000001", today],
      );
    } else {
      mockDb.holidays.push({
        id: "81000000-0000-4000-8000-000000000001",
        date: today,
        name: "Today",
        kind: "company",
        createdBy: null,
        createdAt: new Date().toISOString(),
        removedAt: null,
        removedBy: null,
      });
    }
    expect(
      await failure(
        removeHoliday(HR, { id: "81000000-0000-4000-8000-000000000001" }, { store: b.store }),
      ),
    ).toMatchObject({ code: "CONFLICT", status: 409 });
    expect(
      await failure(removeHoliday(HR, { id: crypto.randomUUID() }, { store: b.store })),
    ).toMatchObject({ status: 404 });
  });
});

describe("postgres only — the database guards the calendar", () => {
  it("UPDATE/DELETE/TRUNCATE are refused; removing a past holiday is refused even directly", async () => {
    await postgres();
    for (const stmt of [`update holidays set name = 'renamed'`, `delete from holidays`]) {
      await expect(db.query(stmt)).rejects.toMatchObject({ constraint: "holidays_append_only" });
    }
    // TRUNCATE is refused too (work_requests reference it since TASK-038 B; the trigger backs it).
    await expect(db.query(`truncate holidays`)).rejects.toThrow();
    await db.query(
      `insert into holidays (holiday_date, name, kind) values (current_date - 1, 'Yesterday', 'company')`,
    );
    await expect(
      db.query(`update holidays set removed_at = now(), removed_by = $1 where name = 'Yesterday'`, [
        carla,
      ]),
    ).rejects.toMatchObject({ constraint: "holidays_remove_future_only" });
  });
});

describe("parity — memory vs Postgres", () => {
  it("same calendar after the same changes", async () => {
    const script = async (b: Backend) => {
      const { holiday } = await addHoliday(
        HR,
        { date: d(40), name: "Company day", kind: "company" },
        { store: b.store },
      );
      await addHoliday(
        HR,
        { date: d(41), name: "Special", kind: "special_non_working" },
        { store: b.store },
      );
      await removeHoliday(HR, { id: holiday.id }, { store: b.store });
      return (await b.repo.listHolidays()).map(({ id: _i, createdAt: _c, removedAt, ...rest }) => ({
        ...rest,
        removed: removedAt !== null,
      }));
    };
    const pg = await script(await postgres());
    const mem = await script(await memory());
    expect(mem).toEqual(pg);
  });
});
