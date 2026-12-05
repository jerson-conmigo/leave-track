import postgres from "postgres";
import { describe, expect, it } from "vitest";
import { createPostgresRepository } from "@/lib/data/postgres-repository";
import type { SqlClient } from "@/lib/db/sql";
import { TABLE_SORTS, type TableRequest } from "@/lib/pagination/offset";
// @ts-expect-error -- plain JS helper without type declarations
import { assertLocal, readLocalStatus } from "../../scripts/lib/local-only.mjs";

/**
 * TASK-072 (AC5) — times every statement the numbered tables send, using the REAL repository SQL,
 * on the LOCAL Supabase database. Seeded inside one transaction that is ROLLED BACK.
 * Dataset (as ADR-E017): 60k requests (2,982 pending), ~117k audit rows, 10k resolution events.
 * Skipped unless asked for:  BENCH=1 npx vitest run tests/bench   (needs `npm run local:start`)
 */
const LIMIT_MS = 200;
const RUNS = 5;
const SIZE = 100; // the largest page size

async function seed(tx: postgres.TransactionSql) {
  await tx.unsafe("set local session_replication_role = replica"); // skip business triggers
  const person = (name: string, role: string, manager: string | null) =>
    tx`insert into users (name, first_name, last_name, email, role, manager_id)
       values (${name}, ${name}, 'Bench', ${`${name}@bench.invalid`}, ${role}, ${manager})
       returning id`.then((r) => r[0]!.id as string);
  const hr = await person("bench-hr", "hr_admin", null);
  const manager = await person("bench-manager", "manager", hr);
  await tx`insert into users (name, first_name, last_name, email, role, manager_id)
    select 'bench-m' || n, 'M', 'Bench', 'bench-m' || n || '@bench.invalid', 'manager', ${hr}::uuid
      from generate_series(1, 119) n`; // with bench-manager: HR has 120 reports
  await tx`insert into users (name, first_name, last_name, email, role, manager_id)
    select 'bench-e' || n, 'E', 'Bench', 'bench-e' || n || '@bench.invalid', 'employee', ${manager}::uuid
      from generate_series(1, 120) n`;
  // 240 requesters x 250 one-day requests; HR's and the manager's reports share the pending ones.
  await tx`
    with people as (
      select id, row_number() over (order by email) p from users
       where email like 'bench-m%@bench.invalid' and id <> ${manager}::uuid
          or email like 'bench-e%@bench.invalid'
    ), types as (select array_agg(id) ids from leave_types),
    rows as (
      select p.id user_id, p.p, k, row_number() over (order by k, p.p) n
        from people p cross join generate_series(1, 251) k
    )
    insert into leave_requests (user_id, leave_type_id, start_date, end_date, reason, status,
                                decided_by, decided_at, created_at, days, day_count_rule)
    select user_id, ids[1 + (n % array_length(ids, 1))], date '2000-01-01' + (k * 3)::int,
           date '2000-01-01' + (k * 3)::int, 'bench',
           (case when n <= 2982 then 'pending' else 'approved' end)::request_status,
           case when n <= 2982 then null else ${hr}::uuid end,
           case when n <= 2982 then null else now() - n * interval '1 minute' end,
           now() - n * interval '1 minute', 1,
           (select day_count_rule from leave_requests limit 1)
      from rows, types where n <= 60000`;
  await tx`insert into audit_log (leave_request_id, actor_id, action, occurred_at)
    select id, user_id, 'submitted', created_at from leave_requests where reason = 'bench'`;
  await tx`insert into audit_log (leave_request_id, actor_id, action, occurred_at)
    select id, decided_by, 'approved', decided_at + interval '1 second'
      from leave_requests where reason = 'bench' and status = 'approved'`;
  await tx`insert into balance_resolutions (user_id, leave_type_id, status, deficit_at_proposal,
      unpaid_days_proposed, respond_by, proposed_by, closed_at)
    select u.id, (select id from leave_types where tracks_balance limit 1), 'withdrawn', 1, 1,
           now(), ${hr}::uuid, now()
      from users u, generate_series(1, 5) where u.email like 'bench-%'`;
  await tx`insert into balance_resolution_events (resolution_id, action, actor_id, occurred_at)
    select r.id, 'proposed', ${hr}::uuid, now() - row_number() over (order by r.id) * interval '1 minute'
      from balance_resolutions r, generate_series(1, 10) limit 10000`;
  await tx.unsafe("set local session_replication_role = origin");
  for (const t of [
    "users",
    "leave_requests",
    "audit_log",
    "balance_resolutions",
    "balance_resolution_events",
  ])
    await tx.unsafe(`analyze ${t}`);
  const [e1] = await tx`select id from users where email = 'bench-e1@bench.invalid'`;
  return { hr, manager, employee: e1!.id as string };
}

describe.runIf(process.env.BENCH === "1")("table pages benchmark", () => {
  it(`every statement of every list is within ${LIMIT_MS} ms`, { timeout: 600_000 }, async () => {
    const { DB_URL } = readLocalStatus();
    assertLocal("DB_URL", DB_URL!);
    const sql = postgres(DB_URL!, { max: 1, onnotice: () => {} });
    const ROLLBACK = new Error("rollback");
    const results: { case: string; ms: number; statement: string }[] = [];
    try {
      await sql.begin(async (tx) => {
        const ids = await seed(tx);
        let label = "";
        const timings = new Map<string, number[]>();
        const client = {
          async query(text: string, params: readonly unknown[] = []) {
            const started = performance.now();
            const rows = await tx.unsafe(text, params as never[]);
            const key = text.replace(/\s+/g, " ").slice(0, 60);
            timings.set(key, [...(timings.get(key) ?? []), performance.now() - started]);
            return rows;
          },
        } as unknown as SqlClient;
        const repo = createPostgresRepository(client);
        // An anchor in the past, so the newer-records count has rows to count.
        const anchor = new Date(Date.now() - 24 * 3600_000).toISOString().replace("Z", "000Z");
        const old = new Date(Date.now() - 30 * 24 * 3600_000).toISOString().slice(0, 10);

        const run = async (
          name: string,
          call: (request: TableRequest<never>) => Promise<{ pages: number }>,
          sorts: readonly string[],
        ) => {
          for (const sort of sorts)
            for (const dir of ["asc", "desc"] as const)
              for (const where of ["first", "last"] as const) {
                label = `${name} ${sort} ${dir} ${where}`;
                timings.clear();
                for (let i = 0; i < RUNS; i++)
                  await call({
                    page: where === "first" ? 1 : 1_000_000,
                    size: SIZE,
                    sort: sort as never,
                    dir,
                    anchor,
                  });
                for (const [statement, runs] of timings)
                  results.push({
                    case: label,
                    statement,
                    ms: +runs.sort((a, b) => a - b)[Math.floor(runs.length / 2)]!.toFixed(1),
                  });
              }
        };

        await run("mine", (r) => repo.listMyRequestsTable(ids.employee, {}, r), TABLE_SORTS.mine);
        await run("queue hr", (r) => repo.listTeamRequestsTable(ids.hr, {}, r), TABLE_SORTS.queue);
        await run(
          "queue manager",
          (r) => repo.listTeamRequestsTable(ids.manager, {}, r),
          TABLE_SORTS.queue,
        );
        await run("audit", (r) => repo.listAuditTable({}, r), TABLE_SORTS.audit);
        await run("audit old range", (r) => repo.listAuditTable({ to: old }, r), TABLE_SORTS.audit);
        await run("resolutions", (r) => repo.listResolutionEventsTable({}, r), TABLE_SORTS.res);
        throw ROLLBACK;
      });
    } catch (error) {
      if (error !== ROLLBACK) throw error;
    } finally {
      await sql.end();
    }
    const slowest = [...results].sort((a, b) => b.ms - a.ms).slice(0, 8);
    process.stdout.write(
      `${results.length} timings; slowest:\n${JSON.stringify(slowest, null, 1)}\n`,
    );
    expect(results.filter((r) => r.ms > LIMIT_MS)).toEqual([]);
  });
});
