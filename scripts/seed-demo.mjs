#!/usr/bin/env node
/**
 * npm run db:seed:demo -- --hosted [--dry-run] [--yes]
 *   [--employee=<email>] [--manager=<email>] [--hr=<email>]
 *
 * TASK-086 — demo data for the three real accounts of the hosted project: policies, balances and
 * ledger, leave requests (approved, pending, rejected, cancelled, partly unpaid), two work
 * requests, audit rows and notifications, dated relative to today (scripts/lib/demo-plan.mjs).
 * It first makes sure the 2026–2027 holidays exist (same file as db:seed:holidays).
 *
 * Safe by construction: INSERT-ONLY, one transaction, and it REFUSES when any of the three people
 * already has leave requests, work requests, balances or ledger rows — it never touches existing
 * data and can't run twice. --dry-run runs everything (so the database's own rules are checked)
 * and rolls back. Hosted asks for the database password and the project ref as confirmation.
 */
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { planDemo } from "./lib/demo-plan.mjs";
import { exitWith, LocalOnlyError } from "./lib/local-only.mjs";
import { confirmWrite, DryRun, openTarget, parseSeedArgs } from "./lib/seed-target.mjs";
import { holidaysFromFile, seedHolidays } from "./seed-holidays.mjs";

const DEFAULT_EMAILS = {
  employee: "jerson.conmigo+employee1@stratpoint.com",
  manager: "jerson.conmigo+manager1@stratpoint.com",
  hr: "jerson.conmigo+hradmin1@stratpoint.com",
};
const ROLE = { employee: "employee", manager: "manager", hr: "hr_admin" };
const HOLIDAY_FILE = new URL("../supabase/holidays/ph-2026-2027.json", import.meta.url);

/** Pure: the people found (by email) must be all there, with the right roles, and the chain right. */
export function checkPeople(found, emails) {
  const people = {};
  for (const who of Object.keys(emails)) {
    const row = found.find((u) => u.email.toLowerCase() === emails[who].toLowerCase());
    if (!row)
      throw new LocalOnlyError(`no user with email ${emails[who]} — create the account first.`);
    if (row.role !== ROLE[who])
      throw new LocalOnlyError(`${row.email} is a ${row.role}, expected ${ROLE[who]}.`);
    people[who] = { id: row.id, name: row.name, managerId: row.manager_id };
  }
  if (people.employee.managerId !== people.manager.id) {
    throw new LocalOnlyError(
      "the employee's manager is not the manager account — fix users.manager_id first.",
    );
  }
  return people;
}

async function main() {
  const opts = parseSeedArgs(process.argv.slice(2), ["--employee", "--manager", "--hr"]);
  const emails = {
    employee: opts.options.employee || DEFAULT_EMAILS.employee,
    manager: opts.options.manager || DEFAULT_EMAILS.manager,
    hr: opts.options.hr || DEFAULT_EMAILS.hr,
  };
  const target = await openTarget(opts);
  const { sql } = target;
  process.stdout.write(`db:seed:demo: ${target.label}${opts.dryRun ? " (dry run)" : ""}\n`);
  try {
    const found = await sql`select id, name, email, role::text as role, manager_id from users
                             where lower(email) in ${sql(Object.values(emails).map((e) => e.toLowerCase()))}`;
    const people = checkPeople(found, emails);
    const ids = Object.values(people).map((p) => p.id);
    const [busy] = await sql`select
      (select count(*) from leave_requests where user_id in ${sql(ids)})::int as requests,
      (select count(*) from work_requests where user_id in ${sql(ids)})::int as work,
      (select count(*) from leave_balances where user_id in ${sql(ids)})::int as balances,
      (select count(*) from balance_ledger where user_id in ${sql(ids)})::int as ledger`;
    if (busy.requests + busy.work + busy.balances + busy.ledger > 0) {
      throw new LocalOnlyError(
        `refusing: these accounts already have data (${JSON.stringify(busy)}). The demo seeder only fills empty accounts.`,
      );
    }
    const types = Object.fromEntries(
      (await sql`select id, name from leave_types`).map((t) => [t.name, t.id]),
    );
    for (const n of ["Vacation", "Sick", "Unpaid"])
      if (!types[n]) throw new LocalOnlyError(`leave type ${n} is missing.`);
    const today = new Date().toISOString().slice(0, 10);
    const holidayRowsToAdd = holidaysFromFile(JSON.parse(readFileSync(HOLIDAY_FILE, "utf8")));

    const [{ last }] = await sql`select max(period)::text as last from accrual_runs`;
    const run = async (tx) => {
      const added = await seedHolidays(tx, holidayRowsToAdd);
      const live =
        await tx`select id, holiday_date::text as date, name, kind from holidays where removed_at is null`;
      const plan = planDemo({
        today,
        holidays: live.map((h) => h.date),
        holidayRows: live,
        types,
        people: { employee: people.employee, manager: people.manager, hr: people.hr },
      });
      const earliest = plan.policies.map((p) => p.effective_from).sort()[0];
      if (last && last >= earliest) {
        throw new LocalOnlyError(
          `refusing: monthly accrual already ran for ${last.slice(0, 7)}, and the demo policies start ${earliest} — the database does not allow policies back-dated before an accrued month.`,
        );
      }
      return { added, plan };
    };
    // Preview in a rolled-back transaction: it exercises every database rule without writing.
    const preview = await sql
      .begin(async (tx) => {
        const r = await run(tx);
        await writePlan(r.plan, ioFor(tx));
        throw Object.assign(new DryRun("preview"), { result: r });
      })
      .catch((e) => {
        if (e instanceof DryRun) return e.result;
        throw e;
      });
    const s = preview.plan.summary;
    process.stdout.write(
      `Plan for ${people.employee.name}, ${people.manager.name}, ${people.hr.name} (today ${today}):\n` +
        `  ${preview.added.toAdd.length} holidays to add, ${s.requests} leave requests ${JSON.stringify(s.byStatus)}, ` +
        `${s.withUnpaidDays} with unpaid days,\n  ${s.workRequests} work requests, ${s.ledgerRows} ledger rows, ${s.notifications} notifications.\n` +
        "The database accepted all of it in a rolled-back check.\n",
    );
    if (opts.dryRun) return void process.stdout.write("Dry run: nothing was written.\n");
    if (!(await confirmWrite(target, opts)))
      return void process.stdout.write("Not confirmed: nothing was written.\n");
    await sql.begin(async (tx) => {
      const r = await run(tx);
      await writePlan(r.plan, ioFor(tx));
    });
    process.stdout.write("Done. Sign in as each account to see the demo data.\n");
  } finally {
    await sql.end({ timeout: 5 });
  }
}

/**
 * Inserts the plan through `io` (inside the caller's transaction) and checks that every ledger
 * equals its balance. `io.insert(table, rows, cols)` and `io.query(text)` let a test run the very
 * same writes against an in-memory Postgres.
 */
export async function writePlan(plan, io) {
  await io.query("select set_config('leavetrack.allow_backdated', 'on', true)"); // transaction-local
  const t = (table, rows, cols) => (rows.length ? io.insert(table, rows, cols) : null);
  await t("leave_policy_versions", plan.policies, [
    "user_id",
    "leave_type_id",
    "accrual_per_month",
    "effective_from",
    "created_by",
    "created_at",
  ]);
  await t("leave_requests", plan.leaveRows, [
    "id",
    "user_id",
    "leave_type_id",
    "start_date",
    "end_date",
    "reason",
    "status",
    "decided_by",
    "decided_at",
    "decision_reason",
    "created_at",
    "cancelled_at",
    "cancelled_by",
    "days",
    "day_count_rule",
    "unpaid_days",
  ]);
  await t("audit_log", plan.audit, ["leave_request_id", "actor_id", "action", "occurred_at"]);
  await t("leave_balances", plan.balances, ["user_id", "leave_type_id", "balance", "updated_at"]);
  await t("balance_ledger", plan.ledger, [
    "user_id",
    "leave_type_id",
    "delta",
    "balance_after",
    "source",
    "source_key",
    "leave_request_id",
    "actor_id",
    "occurred_at",
  ]);
  await t("work_requests", plan.workRequests, [
    "id",
    "user_id",
    "work_date",
    "classification",
    "holiday_id",
    "holiday_name",
    "hours",
    "compensation",
    "reason",
    "status",
    "decided_by",
    "decided_at",
    "decision_reason",
    "cto_days",
    "created_at",
  ]);
  await t("notifications", plan.notifications, [
    "recipient_id",
    "type",
    "payload",
    "read_at",
    "created_at",
    "dedupe_key",
  ]);
  const off = await io.query(`select b.user_id from leave_balances b
      left join (select user_id, leave_type_id, sum(delta) s from balance_ledger group by 1, 2) l
        using (user_id, leave_type_id)
     where b.balance is distinct from coalesce(l.s, 0)`);
  if (off.length) throw new Error("a balance does not match its ledger — nothing was written.");
}

/** The postgres.js transaction as the `io` writePlan wants. */
export const ioFor = (tx) => ({
  query: (text) => tx.unsafe(text),
  insert: (table, rows, cols) =>
    tx`insert into ${tx(table)} ${tx(
      rows.map((r) => ("payload" in r ? { ...r, payload: tx.json(r.payload) } : r)),
      ...cols,
    )}`,
});

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((error) => exitWith("db:seed:demo", error));
}
