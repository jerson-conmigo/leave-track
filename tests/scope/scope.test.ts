import type { PGlite } from "@electric-sql/pglite";
import { afterEach, describe, expect, it } from "vitest";
import { USER_IDS } from "@/lib/data/mock/fixtures";
import { mockDb, resetMockDb } from "@/lib/data/mock/store";
import { scopePeople } from "@/lib/scope/memory";
import { ALLOWED_PEOPLE } from "@/lib/scope/people";
import { SCOPE_LABEL, SCOPES_FOR_ROLE, VIEW_SCOPES, type ViewScope } from "@/lib/scope/types";
import { closeAfterEachTest, createTestDb } from "../db/helpers";

/**
 * TASK-049 (phase 1) — the ONE definition of "who may I see" (lib/scope), used by Analytics and
 * the Calendar. The SQL set (real Postgres, PGlite) and the in-memory mirror must give the same
 * people for every actor, scope and person — including people outside the scope, which a person
 * filter must never reveal.
 */
const { carla, ben, maya, ana, jordan, priya, sam } = USER_IDS;
let db: PGlite;
const track = closeAfterEachTest();
afterEach(() => resetMockDb());

async function sqlPeople(actor: string, scope: ViewScope, person: string | null = null) {
  const rows = await db.query<{ id: string }>(
    `with ${ALLOWED_PEOPLE} select id from allowed order by id`,
    [actor, scope, person],
  );
  return rows.rows.map((r) => r.id);
}
async function sqlScope(actor: string, scope: ViewScope) {
  const rows = await db.query<{ id: string }>(
    `with ${ALLOWED_PEOPLE} select id from allowed_all order by id`,
    [actor, scope, null],
  );
  return rows.rows.map((r) => r.id);
}
const memory = (actor: string, scope: ViewScope) => [...scopePeople(actor, scope)].sort();

const CASES: [string, string, ViewScope, string[]][] = [
  ["an employee, me", ana, "me", [ana]],
  ["an employee asking for team", ana, "team", []],
  ["an employee asking for org", ana, "org", []],
  ["a manager, me", ben, "me", [ben]],
  ["a manager, team = direct reports only", ben, "team", [ana, jordan, priya]],
  ["a manager asking for org", ben, "org", []],
  ["HR, me", carla, "me", [carla]],
  ["HR, team = their direct reports", carla, "team", [ben, maya]],
  ["a manager in Maya's team", maya, "team", [sam, USER_IDS.lena, USER_IDS.diego]],
];

describe("lib/scope — SQL set and in-memory mirror agree", () => {
  it.each(CASES)("%s", async (_name, actor, scope, expected) => {
    ({ db } = await createTestDb());
    track(db);
    resetMockDb();
    expect(await sqlScope(actor, scope)).toEqual([...expected].sort());
    expect(memory(actor, scope)).toEqual([...expected].sort());
  });

  it("HR 'org' is everyone, in both", async () => {
    ({ db } = await createTestDb());
    track(db);
    resetMockDb();
    const all = mockDb.users.map((u) => u.id).sort();
    expect(await sqlScope(carla, "org")).toEqual(all);
    expect(memory(carla, "org")).toEqual(all);
  });

  it("an inactive actor gets nobody, in both", async () => {
    ({ db } = await createTestDb());
    track(db);
    resetMockDb();
    await db.query(`update users set is_active = false where id = $1`, [ana]);
    mockDb.users.find((u) => u.id === ana)!.isActive = false;
    expect(await sqlScope(ana, "me")).toEqual([]);
    expect(memory(ana, "me")).toEqual([]);
  });

  it("the person filter narrows inside the scope and ignores anyone outside it", async () => {
    ({ db } = await createTestDb());
    track(db);
    resetMockDb();
    expect(await sqlPeople(ben, "team", jordan)).toEqual([jordan]);
    expect(await sqlPeople(ben, "team", sam)).toEqual([ana, jordan, priya].sort()); // Maya's report: ignored
    expect(await sqlPeople(ana, "me", jordan)).toEqual([ana]); // a colleague can't be picked
    expect(await sqlPeople(ana, "org", ben)).toEqual([]); // not entitled → still nobody
    expect(await sqlPeople(carla, "org", sam)).toEqual([sam]);
  });
});

describe("lib/scope types", () => {
  it("each role's views, default first — managers: team then me; HR: org then me", () => {
    expect(SCOPES_FOR_ROLE.employee).toEqual(["me"]);
    expect(SCOPES_FOR_ROLE.manager).toEqual(["team", "me"]);
    expect(SCOPES_FOR_ROLE.hr_admin).toEqual(["org", "me"]);
    for (const scopes of Object.values(SCOPES_FOR_ROLE)) {
      for (const s of scopes) expect(VIEW_SCOPES).toContain(s);
    }
  });

  it("every scope has a plain-language label", () => {
    expect(SCOPE_LABEL).toEqual({ me: "My leave", team: "My team", org: "Organisation" });
  });
});
