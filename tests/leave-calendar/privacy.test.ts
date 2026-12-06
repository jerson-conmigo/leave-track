import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { resetMockDb } from "@/lib/data/mock/store";
import type { SqlClient } from "@/lib/db/sql";
import { createPostgresCalendarStore } from "@/lib/leave-calendar/postgres-store";
import type { CalendarStore } from "@/lib/leave-calendar/store";
import type { CalendarScope } from "@/lib/leave-calendar/types";
import { future } from "../support/dates";
import { closeAfterEachTest, createTestDb } from "../db/helpers";
import {
  addDays,
  ana,
  type Backend,
  ben,
  carla,
  firstMonday,
  jordan,
  makeLeave,
  maya,
  memoryBackend,
  postgresBackend,
  SECRET_DECISION,
  SECRET_REASON,
  sam,
  Sick,
  Vacation,
} from "./support";

/**
 * TASK-049 — the calendar never reads or returns anything private: no free-text reason, no
 * decision note, no balance, no email. The TypeScript type is not the only protection:
 *  1. every SQL statement the Postgres store sends is checked for forbidden columns/tables;
 *  2. the serialized result, for EVERY actor and scope, is checked for planted secrets.
 */
const track = closeAfterEachTest();
afterEach(() => resetMockDb());

const FORBIDDEN =
  /\breason\b|decision|decided_(by|at)|\bbalance|ledger|\bemail\b|auth_user_id|password|photo|first_name|last_name|sessions_valid_after/i;

function recording(sql: SqlClient): { sql: SqlClient; statements: string[] } {
  const statements: string[] = [];
  const wrap = (inner: SqlClient): SqlClient => ({
    query(text, params) {
      statements.push(text);
      return inner.query(text, params);
    },
    transaction: (fn) => inner.transaction((tx) => fn(wrap(tx))),
  });
  return { sql: wrap(sql), statements };
}

const ACTORS: [string, string, CalendarScope][] = [
  ["employee me", ana, "me"],
  ["manager team", ben, "team"],
  ["manager me", ben, "me"],
  ["hr org", carla, "org"],
  ["hr team", carla, "team"],
  ["hr me", carla, "me"],
];

async function plant(b: Backend, month: string) {
  const m = firstMonday(month);
  await makeLeave(b, ana, Vacation, m, addDays(m, 1), { approveBy: ben });
  await makeLeave(b, jordan, Sick, addDays(m, 2), addDays(m, 2));
  await makeLeave(b, ana, Vacation, addDays(m, 14), addDays(m, 14), { rejectBy: ben }); // decision note
  await makeLeave(b, sam, Vacation, m, m, { approveBy: maya });
}

describe("the Postgres store sends only what the calendar needs", () => {
  let statements: string[];
  let store: CalendarStore;
  let b: Backend;
  const month = future("2027-03-01").slice(0, 7);

  beforeEach(async () => {
    const made = await createTestDb();
    track(made.db);
    const rec = recording(made.sql);
    statements = rec.statements;
    b = postgresBackend(made.sql);
    store = createPostgresCalendarStore(rec.sql);
    await plant(b, month);
    statements.length = 0;
  });

  it("no statement mentions a reason, decision note, balance, ledger, email or other personal field", async () => {
    for (const [, actor, scope] of ACTORS) await store.get({ actorId: actor, scope, month });
    expect(statements.length).toBeGreaterThan(0);
    for (const sql of statements) {
      expect(sql, sql.slice(0, 80)).not.toMatch(FORBIDDEN);
    }
  });

  it("the select lists are explicit — never `*` (so a new private column can't leak in)", async () => {
    await store.get({ actorId: carla, scope: "org", month });
    for (const sql of statements) {
      expect(sql).not.toMatch(/select\s+\*/i);
      expect(sql).not.toMatch(/\b[a-z]\w*\.\*/i); // r.* / u.* / t.*
    }
  });

  it("every statement starts from the shared scope set (scope in SQL, never in the app)", async () => {
    await store.get({ actorId: ben, scope: "team", month });
    const scoped = statements.filter((s) => /allowed_all/.test(s));
    // members, people count and the entries query — all three built on the same set
    expect(scoped.length).toBeGreaterThanOrEqual(3);
    const entries = statements.find((s) => /leave_requests r/.test(s))!;
    expect(entries).toMatch(/join allowed a on a\.id = r\.user_id/);
    expect(entries).toMatch(/not r\.is_deleted/);
    expect(entries).toMatch(/r\.status in \('pending', 'approved'\)/);
    // the overlap is a daterange test, so the existing partial GiST index can serve it (phase 4)
    expect(entries).toMatch(
      /daterange\(r\.start_date, r\.end_date, '\[\]'\) && daterange\(\$4::date, \$5::date, '\[\]'\)/,
    );
  });
});

describe.each<[string, () => Promise<Backend>]>([
  [
    "postgres",
    async () => {
      const made = await createTestDb();
      track(made.db);
      return postgresBackend(made.sql);
    },
  ],
  [
    "memory",
    async () => {
      resetMockDb();
      return memoryBackend();
    },
  ],
])("%s store — serialized output carries no private data", (_name, make) => {
  it("planted reasons, decision notes and emails never appear, for any actor or scope", async () => {
    const b = await make();
    const month = future("2027-03-01").slice(0, 7);
    await plant(b, month);
    for (const [label, actor, scope] of ACTORS) {
      const raw = await b.calendar.get({ actorId: actor, scope, month });
      const json = JSON.stringify(raw);
      expect(json, label).not.toContain(SECRET_REASON);
      expect(json, label).not.toContain(SECRET_DECISION);
      expect(json, label).not.toMatch(/@leavetrack\.test/i); // seeded emails
      expect(json, label).not.toMatch(/"reason"|"decision|"balance|"email"/i);
      for (const m of raw.members) expect(Object.keys(m).sort()).toEqual(["id", "name"]);
    }
  });
});
