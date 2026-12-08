import { beforeEach, describe, expect, it } from "vitest";
import { LEAVE_TYPE_IDS, USER_IDS } from "@/lib/data/mock/fixtures";
import { mockRepository } from "@/lib/data/mock/repository";
import { mockDb, resetMockDb } from "@/lib/data/mock/store";
import { createPostgresRepository } from "@/lib/data/postgres-repository";
import type { LeaveRepository } from "@/lib/data/repositories";
import type { SqlClient } from "@/lib/db/sql";
import { TABLE_SORTS, type TableRequest } from "@/lib/pagination/offset";
import { decodeCursor } from "@/lib/pagination/cursor";
import { filterRecord, type Page, type PageRequest } from "@/lib/pagination/page";
import { closeAfterEachTest, createTestDb } from "../db/helpers";

/**
 * TASK-050 (phase 2) on BOTH stores with one set of rows:
 *  AC1 — filters combine; AC2 — pages are stable under concurrent inserts, to the microsecond;
 *  AC3 — scope is never widened. The unpaged methods stay exactly as they were.
 */
const { carla, ben, maya, ana, jordan, priya } = USER_IDS;
const { Vacation, Sick, Unpaid } = LEAVE_TYPE_IDS;

const uid = (prefix: string, n: number) =>
  `${prefix}000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
const reqId = (n: number) => uid("70", n);
const auditId = (n: number) => uid("71", n);
const RESOLUTION = uid("72", 1);
const eventId = (n: number) => uid("73", n);

/** Timestamps that differ only in MICROSECONDS, plus a pair that is exactly equal (id tie). */
const at = (n: number) =>
  `2026-11-25T10:00:00.${String(500000 + (n === 4 ? 3 : n)).padStart(6, "0")}Z`;

type NewRequest = {
  n: number;
  user: string;
  type: string;
  day: string;
  createdAt: string;
};

type Backend = {
  repo: LeaveRepository;
  addRequest(r: NewRequest): Promise<void>;
  addAudit(n: number, request: number, occurredAt: string): Promise<void>;
  addEvent(n: number, occurredAt: string): Promise<void>;
  cancel(n: number): Promise<void>;
  softDelete(n: number): Promise<void>;
  moveManager(user: string, manager: string): Promise<void>;
};

const track = closeAfterEachTest();

async function postgresBackend(): Promise<Backend> {
  const t = await createTestDb();
  track(t.db);
  const run = async (text: string, params: unknown[]) => void (await t.db.query(text, params));
  await run(
    `insert into balance_resolutions (id, user_id, leave_type_id, status, deficit_at_proposal,
       unpaid_days_proposed, respond_by, proposed_by, closed_at,
       unpaid_days_applied, recovery_days_applied)
     values ($1, $2, $3, 'finalized', 1, 1, now(), $4, now(), 1, 0)`,
    [RESOLUTION, ana, Vacation, carla],
  );
  return {
    repo: createPostgresRepository(t.sql),
    addRequest: (r) =>
      run(
        `insert into leave_requests (id, user_id, leave_type_id, start_date, end_date, days,
           day_count_rule, reason, status, created_at)
         values ($1, $2, $3, $4::date, $4::date, 1, 'business', 'Paging test', 'pending', $5::text::timestamptz)`,
        [reqId(r.n), r.user, r.type, r.day, r.createdAt],
      ),
    addAudit: (n, request, occurredAt) =>
      run(
        `insert into audit_log (id, leave_request_id, actor_id, action, occurred_at)
         values ($1, $2, $3, 'submitted', $4::text::timestamptz)`,
        [auditId(n), reqId(request), ana, occurredAt],
      ),
    addEvent: (n, occurredAt) =>
      run(
        `insert into balance_resolution_events (id, resolution_id, action, actor_id, occurred_at)
         values ($1, $2, 'reminder_sent', null, $3::text::timestamptz)`,
        [eventId(n), RESOLUTION, occurredAt],
      ),
    cancel: (n) =>
      run(`update leave_requests set status = 'cancelled', cancelled_at = now() where id = $1`, [
        reqId(n),
      ]),
    softDelete: (n) => run(`update leave_requests set is_deleted = true where id = $1`, [reqId(n)]),
    moveManager: (user, manager) =>
      run(`update users set manager_id = $2 where id = $1`, [user, manager]),
  };
}

async function memoryBackend(): Promise<Backend> {
  resetMockDb();
  mockDb.balanceResolutions.push({
    id: RESOLUTION,
    userId: ana,
    leaveTypeId: Vacation,
  } as (typeof mockDb.balanceResolutions)[number]);
  const request = (n: number) => mockDb.leaveRequests.find((r) => r.id === reqId(n))!;
  return {
    repo: mockRepository,
    async addRequest(r) {
      mockDb.leaveRequests.push({
        id: reqId(r.n),
        userId: r.user,
        leaveTypeId: r.type,
        startDate: r.day,
        endDate: r.day,
        days: 1,
        dayCountRule: "business",
        reason: "Paging test",
        status: "pending",
        decidedBy: null,
        decidedAt: null,
        decisionReason: null,
        isDeleted: false,
        createdAt: r.createdAt,
      } as (typeof mockDb.leaveRequests)[number]);
    },
    async addAudit(n, requestN, occurredAt) {
      mockDb.auditLog.push({
        id: auditId(n),
        leaveRequestId: reqId(requestN),
        actorId: ana,
        action: "submitted",
        occurredAt,
      });
    },
    async addEvent(n, occurredAt) {
      mockDb.balanceResolutionEvents.push({
        id: eventId(n),
        resolutionId: RESOLUTION,
        action: "reminder_sent",
        actorId: null,
        balanceBefore: null,
        balanceAfter: null,
        details: {},
        occurredAt,
      } as (typeof mockDb.balanceResolutionEvents)[number]);
    },
    async cancel(n) {
      request(n).status = "cancelled";
    },
    async softDelete(n) {
      request(n).isDeleted = true;
    },
    async moveManager(user, manager) {
      mockDb.users.find((u) => u.id === user)!.managerId = manager;
    },
  };
}

/** Eight pending requests (Ana and Jordan, in 2027), their audit rows and eight events. */
async function load(b: Backend) {
  for (let n = 1; n <= 8; n++) {
    await b.addRequest({
      n,
      user: n <= 5 ? ana : jordan,
      type: n % 2 ? Vacation : Sick,
      day: `2027-03-${String(n).padStart(2, "0")}`,
      createdAt: at(n), // 3 and 4 share one instant
    });
    await b.addAudit(n, n, at(n));
    await b.addEvent(n, at(n));
  }
}

type Fetch<T> = (page: PageRequest) => Promise<Page<T>>;

/** Every page from the newest, decoding each cursor as the app would. */
async function walk<T extends { id: string }>(
  fetch: Fetch<T>,
  kind: "mine" | "queue" | "audit" | "res",
  filter: object,
  limit: number,
  between?: (pageNumber: number) => Promise<void>,
): Promise<string[]> {
  const ids: string[] = [];
  let after: PageRequest["after"] = null;
  for (let n = 1; n < 100; n++) {
    const page: Page<T> = await fetch({ limit, after });
    ids.push(...page.items.map((i) => i.id));
    if (!page.nextCursor) return ids;
    expect(page.items).toHaveLength(limit);
    after = decodeCursor(page.nextCursor, kind, filterRecord(filter));
    expect(after).not.toBeNull();
    await between?.(n);
  }
  throw new Error("the walk never ended");
}

const lists = (repo: LeaveRepository) =>
  [
    ["mine", {}, (p: PageRequest) => repo.listMyRequestsPage(ana, {}, p)],
    ["queue", {}, (p: PageRequest) => repo.listTeamRequestsPage(ben, {}, p)],
    ["audit", {}, (p: PageRequest) => repo.listAuditPage({}, p)],
    ["res", {}, (p: PageRequest) => repo.listResolutionEventsPage({}, p)],
  ] as const;

const everything = async (repo: LeaveRepository) => {
  const out: Record<string, string[]> = {};
  for (const [kind, filter, fetch] of lists(repo)) {
    out[kind] = await walk(fetch as Fetch<{ id: string }>, kind, filter, 100);
  }
  return out;
};

describe.each([
  ["postgres", postgresBackend],
  ["memory", memoryBackend],
] as const)("%s", (_name, make) => {
  let b: Backend;
  beforeEach(async () => {
    b = await make();
    await load(b);
  });

  describe("TASK-072 — numbered pages", () => {
    const req = <S extends string = "created">(over: Partial<TableRequest<S>> = {}) => ({
      page: 1,
      size: 3,
      sort: "created" as S,
      dir: "desc" as const,
      anchor: null,
      ...over,
    });
    const filter = { from: "2027-01-01" };
    const ids = (p: { items: { id: string }[] }) => p.items.map((i) => i.id);

    it("totals, ID tie-break, and a page past the end becomes the last", async () => {
      const first = await b.repo.listMyRequestsTable(ana, filter, req());
      expect(first).toMatchObject({ total: 5, pages: 2, page: 1, newer: 0 });
      expect(ids(first)).toEqual([5, 3, 4].map(reqId));
      const past = await b.repo.listMyRequestsTable(ana, filter, req({ page: 9 }));
      expect(past.page).toBe(2);
      expect(ids(past)).toEqual([2, 1].map(reqId));
    });

    it("rows added after the anchor are counted as newer and never shift pages", async () => {
      const first = await b.repo.listMyRequestsTable(ana, filter, req());
      const two = () =>
        b.repo.listMyRequestsTable(ana, filter, req({ page: 2, anchor: first.anchor }));
      const before = ids(await two());
      await b.addRequest({
        n: 30,
        user: ana,
        type: Unpaid,
        day: "2027-06-01",
        createdAt: "2099-01-01T00:00:00.000001Z",
      });
      const after = await two();
      expect(ids(after)).toEqual(before);
      expect(after).toMatchObject({ total: 5, newer: 1 });
    });

    it("the approver's scope limits rows AND total, whatever the person filter says", async () => {
      const queue = (over: object = {}) =>
        b.repo.listTeamRequestsTable(ben, { ...filter, ...over }, req({ size: 100 }));
      expect((await queue()).total).toBe(8);
      await b.moveManager(jordan, maya); // Jordan's 3 rows leave Ben's queue
      const after = await queue();
      expect(after.total).toBe(5);
      expect(ids(after)).not.toEqual(expect.arrayContaining([reqId(6)]));
      expect(await queue({ employeeId: jordan })).toMatchObject({ total: 0, items: [] });
    });

    it("every sort of every list runs, and totals match the rows", async () => {
      for (const dir of ["asc", "desc"] as const) {
        for (const sort of TABLE_SORTS.mine) {
          const page = await b.repo.listMyRequestsTable(ana, filter, req({ sort, dir }));
          expect(page.total, sort).toBe(5);
        }
        for (const sort of TABLE_SORTS.queue) {
          const all = await b.repo.listTeamRequestsTable(
            ben,
            filter,
            req({ sort, dir, size: 100 }),
          );
          expect(all.total, sort).toBe(all.items.length);
        }
        for (const sort of TABLE_SORTS.audit) {
          const page = await b.repo.listAuditTable({}, req({ sort, dir, size: 100 }));
          expect(page.total, sort).toBe(page.items.length);
        }
        for (const sort of TABLE_SORTS.res) {
          const page = await b.repo.listResolutionEventsTable({}, req({ sort, dir }));
          expect(page.total, sort).toBe(8);
        }
      }
    });
  });

  describe("AC2 — stable keyset pages", () => {
    it.each([1, 2, 3])("walking pages of %i equals the whole list, in every list", async (size) => {
      const whole = await everything(b.repo);
      for (const [kind, filter, fetch] of lists(b.repo)) {
        const walked = await walk(fetch as Fetch<{ id: string }>, kind, filter, size);
        expect(walked, kind).toEqual(whole[kind]);
        expect(new Set(walked).size, kind).toBe(walked.length);
      }
    });

    it("orders newest first to the MICROSECOND, equal instants by id", async () => {
      const mine = await walk(
        (p) => b.repo.listMyRequestsPage(ana, { from: "2027-01-01" }, p),
        "mine",
        { from: "2027-01-01" },
        1,
      );
      // at(5) .500005 > at(3) = at(4) .500003 (id asc) > at(2) > at(1)
      expect(mine).toEqual([5, 3, 4, 2, 1].map(reqId));
    });

    it("rows inserted between pages never duplicate, drop or shift older ones", async () => {
      const before = await everything(b.repo);
      let next = 20;
      for (const [kind, filter, fetch] of lists(b.repo)) {
        const walked = await walk(fetch as Fetch<{ id: string }>, kind, filter, 2, async () => {
          const n = next++;
          const createdAt = "2026-12-01T00:00:00.000001Z"; // newer than everything
          await b.addRequest({
            n,
            user: ana,
            type: Unpaid,
            day: new Date(Date.UTC(2027, 4, n - 19)).toISOString().slice(0, 10), // May onwards
            createdAt,
          });
          await b.addAudit(n, n, createdAt);
          await b.addEvent(n, createdAt);
        });
        const originals = walked.filter((id) => before[kind]!.includes(id));
        expect(originals, kind).toEqual(before[kind]);
        expect(new Set(walked).size, kind).toBe(walked.length);
      }
    });

    it("rows inserted at EXACTLY the cursor's instant: lower id is already passed, higher id comes once", async () => {
      const instant = "2026-12-05T00:00:00.000007Z";
      await b.addEvent(60, instant); // the first (newest) page of one will be this row
      const before = await walk((p) => b.repo.listResolutionEventsPage({}, p), "res", {}, 100);
      expect(before[0]).toBe(eventId(60));
      const walked = await walk(
        (p) => b.repo.listResolutionEventsPage({}, p),
        "res",
        {},
        1,
        async (page) => {
          if (page !== 1) return; // the cursor now names (instant, event 60)
          await b.addEvent(59, instant); // sorts ABOVE the boundary (id asc)
          await b.addEvent(61, instant); // sorts BELOW it
        },
      );
      expect(walked).not.toContain(eventId(59));
      expect(walked).toEqual([eventId(60), eventId(61), ...before.slice(1)]);
    });

    it("an OLDER row inserted mid-walk shows up further down (not a snapshot)", async () => {
      const walked = await walk(
        (p) => b.repo.listAuditPage({}, p),
        "audit",
        {},
        2,
        async (page) => {
          if (page === 1) await b.addAudit(40, 1, "2020-01-01T00:00:00.000000Z");
        },
      );
      expect(walked.at(-1)).toBe(auditId(40));
    });

    it("a row that stops matching between pages leaves the filtered list (not a snapshot)", async () => {
      const filter = { status: "pending" as const, from: "2027-01-01" };
      const walked = await walk(
        (p) => b.repo.listMyRequestsPage(ana, filter, p),
        "mine",
        filter,
        2,
        async (page) => {
          if (page === 1) await b.cancel(1);
        },
      );
      expect(walked).toEqual([5, 3, 4, 2].map(reqId));
    });

    it("an exactly full last page has no next cursor", async () => {
      const page = await b.repo.listResolutionEventsPage({ employeeId: ana }, { limit: 8 });
      expect(page.items).toHaveLength(8);
      expect(page.nextCursor).toBeNull();
    });

    it("a limit beyond the bounds is clamped", async () => {
      expect((await b.repo.listAuditPage({}, { limit: 100000 })).items.length).toBeLessThanOrEqual(
        100,
      );
      expect((await b.repo.listAuditPage({}, { limit: -5 })).items).toHaveLength(1);
    });
  });

  describe("AC1 — filters combine", () => {
    const ids = async <T extends { id: string }>(page: Promise<Page<T>>) =>
      (await page).items.map((i) => i.id);
    const all = { limit: 100 };

    it("My requests: type + status + leave-date overlap", async () => {
      expect(
        await ids(
          b.repo.listMyRequestsPage(
            ana,
            { status: "pending", leaveTypeId: Vacation, from: "2027-03-02", to: "2027-03-04" },
            all,
          ),
        ),
      ).toEqual([reqId(3)]);
      // overlap, not "starts inside": the seeded Dec 21–31 request overlaps a window inside it
      expect(
        await ids(b.repo.listMyRequestsPage(ana, { from: "2026-12-24", to: "2026-12-25" }, all)),
      ).toHaveLength(1);
    });

    it("Approvals: person + type + dates, pending only", async () => {
      const filter = { employeeId: jordan, leaveTypeId: Sick, from: "2027-03-01" };
      expect(await ids(b.repo.listTeamRequestsPage(ben, filter, all))).toEqual([8, 6].map(reqId));
      await b.cancel(8);
      expect(await ids(b.repo.listTeamRequestsPage(ben, filter, all))).toEqual([reqId(6)]);
    });

    it("Audit: employee + type + Action + UTC event date", async () => {
      const filter = {
        employeeId: jordan,
        leaveTypeId: Sick,
        action: "submitted" as const,
        from: "2026-11-25",
        to: "2026-11-25",
      };
      expect(await ids(b.repo.listAuditPage(filter, all))).toEqual([8, 6].map(auditId));
      expect(await ids(b.repo.listAuditPage({ ...filter, action: "approved" }, all))).toEqual([]);
    });

    it("the date filter is the Philippine date (TASK-065): 23:30 UTC is already the next PHT day", async () => {
      await b.addEvent(50, "2026-11-26T23:30:00.000000Z"); // 27 Nov 07:30 PHT
      const on = (day: string) => ids(b.repo.listResolutionEventsPage({ from: day, to: day }, all));
      expect(await on("2026-11-26")).toEqual([]);
      expect(await on("2026-11-27")).toEqual([eventId(50)]);
    });

    it("Resolution events: employee + type", async () => {
      expect(await ids(b.repo.listResolutionEventsPage({ leaveTypeId: Sick }, all))).toEqual([]);
      expect(await ids(b.repo.listResolutionEventsPage({ employeeId: jordan }, all))).toEqual([]);
    });

    it("soft-deleted requests are in no list (BR-04)", async () => {
      await b.softDelete(3);
      const after = await everything(b.repo);
      expect(after.mine).not.toContain(reqId(3));
      expect(after.queue).not.toContain(reqId(3));
      expect(after.audit).not.toContain(auditId(3));
    });
  });

  describe("AC3 — scope", () => {
    it("a person filter only narrows: someone outside the queue gives nothing", async () => {
      expect(
        (await b.repo.listTeamRequestsPage(maya, { employeeId: ana }, { limit: 50 })).items,
      ).toEqual([]);
      expect((await b.repo.listTeamRequestsPage(ana, {}, { limit: 50 })).items).toEqual([]);
    });

    it("another approver's cursor position never widens the queue", async () => {
      const first = await b.repo.listTeamRequestsPage(ben, {}, { limit: 1 });
      const after = decodeCursor(first.nextCursor, "queue", {});
      const page = await b.repo.listTeamRequestsPage(maya, {}, { limit: 100, after });
      const mayas = (await b.repo.listTeamRequests(maya, { status: "pending" })).map((r) => r.id);
      for (const r of page.items) expect(mayas).toContain(r.id);
      expect(page.items.map((r) => r.employee.id)).not.toContain(ana);
    });

    it("an org-chart change between pages moves the rest of the queue away", async () => {
      const first = await b.repo.listTeamRequestsPage(ben, { employeeId: ana }, { limit: 2 });
      await b.moveManager(ana, maya);
      const after = decodeCursor(first.nextCursor, "queue", { employeeId: ana });
      expect(
        (await b.repo.listTeamRequestsPage(ben, { employeeId: ana }, { limit: 2, after })).items,
      ).toEqual([]);
    });

    it("the person list is exactly who can be decided, by name", async () => {
      const people = await b.repo.listDecidablePeople(ben);
      expect(people.map((p) => p.id)).toEqual(expect.arrayContaining([ana, jordan, priya]));
      expect(people.map((p) => p.id)).not.toContain(ben);
      expect(people.map((p) => p.name)).toEqual(
        [...people.map((p) => p.name)].sort((x, y) =>
          x.toLowerCase().localeCompare(y.toLowerCase()),
        ),
      );
      expect(Object.keys(people[0]!).sort()).toEqual(["id", "name"]);
      expect(await b.repo.listDecidablePeople(ana)).toEqual([]);
    });
  });

  describe("compatibility with the unpaged methods", () => {
    it("same views, including 'available' counted over ALL pending requests", async () => {
      const old = await b.repo.listTeamRequests(ben, { status: "pending" });
      for (const row of old) {
        const one = await b.repo.listTeamRequestsPage(
          ben,
          { employeeId: row.employee.id, from: row.startDate, to: row.startDate },
          { limit: 1 },
        );
        expect(one.items[0]).toEqual(row);
      }
    });

    it("a soft-deleted pending request no longer counts against 'available'", async () => {
      const filter = { employeeId: ana, from: "2027-03-01", to: "2027-03-01" };
      const available = async () =>
        (await b.repo.listTeamRequestsPage(ben, filter, { limit: 5 })).items[0]!.balanceAvailable;
      const before = await available();
      await b.addRequest({
        n: 70,
        user: ana,
        type: Vacation,
        day: "2027-07-05",
        createdAt: "2026-11-26T00:00:00.000000Z",
      });
      expect(await available()).toBe(before! - 1); // another pending day is reserved
      await b.softDelete(70);
      expect(await available()).toBe(before);
    });

    it("unfiltered, the paged lists hold the same rows as the unpaged ones", async () => {
      const paged = await everything(b.repo);
      const sorted = (rows: { id: string }[]) => rows.map((r) => r.id).sort();
      expect([...paged.mine!].sort()).toEqual(sorted(await b.repo.listMyRequests(ana)));
      expect([...paged.queue!].sort()).toEqual(
        sorted(await b.repo.listTeamRequests(ben, { status: "pending" })),
      );
      expect([...paged.audit!].sort()).toEqual(sorted(await b.repo.listAudit({})));
      expect([...paged.res!].sort()).toEqual(sorted(await b.repo.listResolutionEvents({})));
    });
  });
});

describe("parity — one set of rows, the same pages from both stores", () => {
  it("every list, in the same order", async () => {
    const pg = await postgresBackend();
    await load(pg);
    const fromPg = await everything(pg.repo);
    const mem = await memoryBackend();
    await load(mem);
    expect(await everything(mem.repo)).toEqual(fromPg);
  });

  it("cursors are interchangeable: both name the same position", async () => {
    const pg = await postgresBackend();
    await load(pg);
    const a = await pg.repo.listAuditPage({}, { limit: 3 });
    const mem = await memoryBackend();
    await load(mem);
    expect((await mem.repo.listAuditPage({}, { limit: 3 })).nextCursor).toBe(a.nextCursor);
  });
});

describe("AC3 — scope is in the SQL (structural)", () => {
  async function recorded(run: (repo: LeaveRepository) => Promise<unknown>) {
    const t = await createTestDb();
    track(t.db);
    const seen: { text: string; params: readonly unknown[] }[] = [];
    const sql: SqlClient = {
      query: (text, params = []) => {
        seen.push({ text, params });
        return t.sql.query(text, params);
      },
      transaction: t.sql.transaction,
    };
    await run(createPostgresRepository(sql));
    return seen;
  }
  const after = { t: "2027-01-01T00:00:00.000000Z", i: reqId(1) };
  const noOffset = /\boffset\b/i;

  it("every approvals-queue statement filters on public.can_decide($1, …) first", async () => {
    const seen = await recorded((r) =>
      r.listTeamRequestsPage(ben, { employeeId: ana }, { limit: 5, after }),
    );
    expect(seen).toHaveLength(3);
    for (const q of seen) {
      expect(q.text).toMatch(/where\s+public\.can_decide\(\s*\$1\s*,\s*[rb]\.user_id\s*\)/i);
      expect(q.params[0]).toBe(ben);
      expect(q.text).not.toMatch(noOffset);
    }
    expect(seen[0]!.text).toContain("r.status = 'pending'");
  });

  it("the person list is scoped by can_decide", async () => {
    const [q] = await recorded((r) => r.listDecidablePeople(ben));
    expect(q!.text).toMatch(/where\s+public\.can_decide\(\s*\$1\s*,\s*u\.id\s*\)/i);
    expect(q!.params).toEqual([ben]);
  });

  it("My requests is bound to the session user", async () => {
    const [q] = await recorded((r) => r.listMyRequestsPage(ana, {}, { limit: 5, after }));
    expect(q!.text).toMatch(/where r\.user_id = \$1 and not r\.is_deleted/);
    expect(q!.params[0]).toBe(ana);
  });

  it.each([
    ["mine", (r: LeaveRepository) => r.listMyRequestsPage(ana, {}, { limit: 5, after })],
    ["queue", (r: LeaveRepository) => r.listTeamRequestsPage(ben, {}, { limit: 5, after })],
    ["audit", (r: LeaveRepository) => r.listAuditPage({}, { limit: 5, after })],
    ["res", (r: LeaveRepository) => r.listResolutionEventsPage({}, { limit: 5, after })],
  ])(
    "%s: keyset (no OFFSET); the cursor time is bound as TEXT so microseconds survive",
    async (_kind, run) => {
      const [q] = await recorded(run);
      expect(q!.text).not.toMatch(noOffset);
      expect(q!.text).toMatch(/\$\d::text::timestamptz/);
      expect(q!.text).not.toMatch(/\$\d::timestamptz/);
      expect(q!.params).toContain(after.t);
    },
  );
});
