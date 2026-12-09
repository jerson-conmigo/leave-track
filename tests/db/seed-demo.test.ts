import { readFileSync } from "node:fs";
import path from "node:path";
import type { Transaction } from "@electric-sql/pglite";
import { describe, expect, it } from "vitest";
import { planDemo } from "../../scripts/lib/demo-plan.mjs";
import { writePlan } from "../../scripts/seed-demo.mjs";
import { closeAfterEachTest, createTestDb } from "./helpers";

/**
 * TASK-086 — the demo plan, written by the real writePlan against the real schema (all
 * migrations, triggers and constraints) in an in-memory Postgres: the database itself accepts it,
 * and every ledger equals its balance.
 */
const track = closeAfterEachTest();

const io = (tx: Transaction) => ({
  query: async (text: string) => (await tx.query(text)).rows,
  insert: async (table: string, rows: Record<string, unknown>[], cols: string[]) => {
    for (const r of rows) {
      const values = cols.map((c) => {
        const v = r[c];
        return v !== null && typeof v === "object" ? JSON.stringify(v) : v;
      });
      await tx.query(
        `insert into ${table} (${cols.join(", ")}) values (${cols.map((_, i) => `$${i + 1}`).join(", ")})`,
        values,
      );
    }
  },
});

describe("TASK-086 — demo data against the real schema", () => {
  it.each(["2026-12-09", "2027-03-15"])(
    "%s: the database accepts the whole plan",
    async (today) => {
      const { db } = await createTestDb();
      track(db);
      const ins = async (name: string, email: string, role: string, manager: string | null) =>
        (
          await db.query<{ id: string }>(
            `insert into users (name, email, role, manager_id) values ($1, $2, $3, $4) returning id`,
            [name, email, role, manager],
          )
        ).rows[0]!.id;
      // The seed records an accrual run; policies can't start before an accrued month, so the demo
      // (which fills an account with no accrual history) is checked against a database without one.
      await db.query(`delete from accrual_runs`);
      const hr = await ins("Demo HR", "demo.hr@example.test", "hr_admin", null);
      const manager = await ins("Demo Manager", "demo.manager@example.test", "manager", hr);
      const employee = await ins(
        "Demo Employee",
        "demo.employee@example.test",
        "employee",
        manager,
      );
      const types = Object.fromEntries(
        (await db.query<{ id: string; name: string }>(`select id, name from leave_types`)).rows.map(
          (t) => [t.name, t.id],
        ),
      ) as Record<"Vacation" | "Sick" | "Unpaid", string>;
      const file = JSON.parse(
        readFileSync(
          path.resolve(import.meta.dirname, "../../supabase/holidays/ph-2026-2027.json"),
          "utf8",
        ),
      ) as { holidays: { date: string; name: string; kind: string; verify?: boolean }[] };
      for (const h of file.holidays.filter((x) => !x.verify)) {
        await db.query(
          `insert into holidays (holiday_date, name, kind)
         select $1::date, $2, $3 where not exists (select 1 from holidays where holiday_date = $1::date and removed_at is null)`,
          [h.date, h.name, h.kind],
        );
      }
      const holidayRows = (
        await db.query<{ id: string; date: string; name: string; kind: string }>(
          `select id, holiday_date::text as date, name, kind from holidays where removed_at is null`,
        )
      ).rows;
      const plan = planDemo({
        today,
        holidays: holidayRows.map((h) => h.date),
        holidayRows,
        types,
        people: {
          employee: { id: employee, name: "Demo Employee" },
          manager: { id: manager, name: "Demo Manager" },
          hr: { id: hr, name: "Demo HR" },
        },
      });

      await db.transaction(async (tx) => {
        await writePlan(plan, io(tx));
      });

      const count = async (table: string) =>
        Number(
          (
            await db.query<{ n: string }>(
              `select count(*) n from ${table} where user_id = any($1)`,
              [[employee, manager, hr]],
            )
          ).rows[0]!.n,
        );
      expect(await count("leave_requests")).toBe(10);
      expect(await count("work_requests")).toBe(2);
      expect(await count("balance_ledger")).toBe(plan.ledger.length);
      const bad = await db.query(
        `select 1 from leave_balances b left join (select user_id, leave_type_id, sum(delta) s from balance_ledger group by 1, 2) l using (user_id, leave_type_id) where b.balance is distinct from coalesce(l.s, 0)`,
      );
      expect(bad.rows).toEqual([]);
    },
  );
});
