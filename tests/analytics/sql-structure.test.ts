import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

/**
 * TASK-048 (AC1) — structural guard for the scope: every query in the Postgres store starts from
 * the SAME `allowed` set, which is derived from the actor ($1) and the scope ($2) only, and the
 * store never interpolates a value into SQL or accepts a list of user ids.
 */
const source = readFileSync(
  path.resolve(__dirname, "../../lib/analytics/postgres-store.ts"),
  "utf8",
);
// TASK-049: the scope set lives in lib/scope/people.ts, shared with the Calendar.
const scopeSource = readFileSync(path.resolve(__dirname, "../../lib/scope/people.ts"), "utf8");
const queries = [...source.matchAll(/sql\.query[^(]*\(\s*`([\s\S]*?)`/g)].map((m) => m[1]!);

describe("analytics SQL scope", () => {
  it("has six queries, each built on the shared allowed-people set", () => {
    expect(queries).toHaveLength(6);
    for (const q of queries) expect(q, q.slice(0, 60)).toContain("${ALLOWED_PEOPLE}");
  });

  it("Analytics uses the SHARED scope set (lib/scope) — it does not define its own", () => {
    expect(source).toMatch(/import \{ ALLOWED_PEOPLE \} from "@\/lib\/scope\/people"/);
    expect(source).not.toMatch(/ALLOWED_PEOPLE = `/);
    expect(source).not.toMatch(/allowed_all as/);
  });

  it("the allowed set is derived from the actor, scope and an optional person only", () => {
    const cte = scopeSource.slice(
      scopeSource.indexOf("ALLOWED_PEOPLE = `"),
      scopeSource.indexOf("`;", scopeSource.indexOf("ALLOWED_PEOPLE = `")),
    );
    expect(cte).toMatch(/\$1::uuid/);
    expect(cte).toMatch(/allowed_all as/);
    expect(cte).toMatch(/\$2::text = 'me'/);
    expect(cte).toMatch(/\$2::text = 'team' and u\.manager_id = \$1::uuid/);
    expect(cte).toMatch(/\$2::text = 'org'/);
    // 'team' needs a manager / HR Admin actor; 'org' an active HR Admin; 'me' an active actor.
    expect(cte).toMatch(/a\.role in \('manager', 'hr_admin'\)/);
    expect(cte).toMatch(/a\.is_active and a\.role = 'hr_admin'/);
    expect(cte).toMatch(/u\.id = \$1::uuid and u\.is_active/);
    // The person ($3) can only NARROW allowed_all: it must be inside it, or it is ignored.
    expect(cte).toMatch(/\$3::uuid is null/);
    expect(cte).toMatch(/a\.id = \$3::uuid/);
    expect(cte).toMatch(/not exists \(select 1 from allowed_all x where x\.id = \$3::uuid\)/);
    // allowed_all (the scope) uses only the actor and the scope.
    const scope = cte.slice(cte.indexOf("allowed_all as"), cte.indexOf("allowed as"));
    expect(scope).not.toMatch(/\$[3-9]/);
  });

  it("every call passes the actor and scope first, and no value is interpolated into SQL", () => {
    expect(source).toMatch(/const who = \[actorId, scope, personId\] as const/);
    // Every query takes `who` first; only the year follows it.
    for (const m of source.matchAll(/\n\s{8}(who|\[\.\.\.who, year\]),\n/g)) {
      expect(["who", "[...who, year]"]).toContain(m[1]);
    }
    for (const q of queries) {
      const interpolations = [...q.matchAll(/\$\{([^}]+)\}/g)].map((x) => x[1]);
      expect(interpolations.every((i) => i === "ALLOWED_PEOPLE")).toBe(true);
    }
  });

  it("reads only the ledger, requests, leave types and users — never leave_balances", () => {
    expect(source).not.toMatch(/leave_balances/);
    expect(source).toMatch(/from balance_ledger/);
  });
});
