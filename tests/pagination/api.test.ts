import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { buildOpenApiDocument } from "@/lib/api/openapi";
import { MyLeaveContextSchema, TeamQueueSchema } from "@/lib/api/schemas";
import { LEAVE_TYPE_IDS, USER_IDS } from "@/lib/data/mock/fixtures";
import { mockRepository } from "@/lib/data/mock/repository";
import { mockDb, resetMockDb } from "@/lib/data/mock/store";

/**
 * TASK-050 (phase 5) — GET /api/leave-requests: filters and keyset pages are opt-in; without them
 * the answer is what it was; `status=all` is untouched; bad values and cursors are 400; the scope
 * is the session's whatever is sent. (No DATABASE_URL → the memory store.)
 */
const getSession = vi.fn();
vi.mock("@/lib/auth/session", () => ({ getSession: () => getSession() }));
const { GET } = await import("@/app/api/leave-requests/route");

const { ana, jordan, ben, maya, sam } = USER_IDS;
const { Vacation } = LEAVE_TYPE_IDS;
const as = (userId: string, role: "employee" | "manager") =>
  getSession.mockResolvedValue({ userId, role });
const get = async (query: string) => {
  const res = await GET(new NextRequest(`http://localhost/api/leave-requests?${query}`), undefined);
  return { status: res.status, headers: res.headers, body: await res.json() };
};
const ids = (rows: { id: string }[]) => rows.map((r) => r.id);

beforeEach(() => {
  getSession.mockReset();
  as(ana, "employee");
});
afterEach(() => resetMockDb());

describe("without the new parameters nothing changes", () => {
  it("mine: the same rows, and no nextCursor key", async () => {
    const { body } = await get("scope=mine");
    expect(body.data.requests).toEqual(await mockRepository.listMyRequests(ana));
    expect(body.data).not.toHaveProperty("nextCursor");
    expect(Object.keys(body.data).sort()).toEqual(["balances", "requests"]);
  });

  it("team, pending and all: the same rows, no nextCursor; unknown and empty params ignored", async () => {
    as(ben, "manager");
    const pending = await get("scope=team&userId=x&q=text&limit=&type=");
    expect(pending.body.data).toEqual({
      requests: await mockRepository.listTeamRequests(ben, { status: "pending" }),
    });
    const all = await get("scope=team&status=all");
    expect(all.body.data).toEqual({ requests: await mockRepository.listTeamRequests(ben) });
  });

  it("status=all ignores the new parameters, even unusable ones (not extended)", async () => {
    as(ben, "manager");
    const plain = await get("scope=team&status=all");
    const noisy = await get(
      `scope=team&status=all&person=${ana}&limit=1&cursor=nonsense&type=zzz&from=never`,
    );
    expect(noisy.status).toBe(200);
    expect(noisy.body).toEqual(plain.body);
  });
});

describe("filters", () => {
  it("mine: requestStatus + type + leave-date overlap; no nextCursor without limit/cursor", async () => {
    const { body } = await get(
      `scope=mine&requestStatus=approved&type=${Vacation}&from=2026-08-12&to=2026-08-12`,
    );
    expect(body.data.requests).toHaveLength(1);
    expect(body.data.requests[0]).toMatchObject({ status: "approved", startDate: "2026-08-10" });
    expect(body.data).not.toHaveProperty("nextCursor");
    expect(body.data.balances.length).toBeGreaterThan(0);
  });

  it("filters alone return EVERY match, not just one page", async () => {
    const template = mockDb.leaveRequests.find((r) => r.userId === ana)!;
    for (let n = 0; n < 130; n++) {
      mockDb.leaveRequests.push({
        ...template,
        id: `74000000-0000-4000-8000-${String(n).padStart(12, "0")}`,
        status: "cancelled",
        createdAt: new Date(Date.UTC(2026, 0, 1, 0, n)).toISOString(),
      });
    }
    const { body } = await get("scope=mine&requestStatus=cancelled");
    expect(body.data.requests.length).toBeGreaterThanOrEqual(130);
    expect(new Set(ids(body.data.requests)).size).toBe(body.data.requests.length);
    expect(body.data).not.toHaveProperty("nextCursor");
  });

  it("team: person only narrows the queue; someone outside it gives nothing", async () => {
    as(ben, "manager");
    const one = await get(`scope=team&person=${jordan}`);
    expect(one.body.data.requests.length).toBeGreaterThan(0);
    for (const r of one.body.data.requests) expect(r.employee.id).toBe(jordan);
    expect((await get(`scope=team&person=${sam}`)).body.data).toEqual({ requests: [] });
  });

  it("a person parameter never changes whose list scope=mine is", async () => {
    const { body } = await get(`scope=mine&person=${jordan}&limit=100`);
    expect(ids(body.data.requests).sort()).toEqual(
      ids(await mockRepository.listMyRequests(ana)).sort(),
    );
  });
});

describe("pages", () => {
  it("walks mine with limit and nextCursor, ending in null; the envelope matches the schema", async () => {
    const seen: string[] = [];
    let query = "scope=mine&limit=2";
    for (let n = 0; n < 10; n++) {
      const { body, status, headers } = await get(query);
      expect(status).toBe(200);
      expect(headers.get("cache-control")).toBe("private, no-store");
      expect(MyLeaveContextSchema.safeParse(body.data).success).toBe(true);
      seen.push(...ids(body.data.requests));
      if (body.data.nextCursor === null) break;
      query = `scope=mine&limit=2&cursor=${body.data.nextCursor}`;
    }
    expect(seen.sort()).toEqual(ids(await mockRepository.listMyRequests(ana)).sort());
  });

  it("a cursor without limit pages at 50; a team page matches its schema", async () => {
    as(ben, "manager");
    const first = await get("scope=team&limit=1");
    expect(TeamQueueSchema.safeParse(first.body.data).success).toBe(true);
    const next = await get(`scope=team&cursor=${first.body.data.nextCursor}`);
    expect(next.status).toBe(200);
    expect(next.body.data.nextCursor).toBeNull();
    expect(ids(next.body.data.requests)).not.toContain(first.body.data.requests[0].id);
  });

  it("another approver's cursor never widens a queue", async () => {
    as(ben, "manager");
    const { body } = await get("scope=team&limit=1");
    as(maya, "manager");
    const theirs = await get(`scope=team&limit=100&cursor=${body.data.nextCursor}`);
    const allowed = ids(await mockRepository.listTeamRequests(maya, { status: "pending" }));
    for (const id of ids(theirs.body.data.requests)) expect(allowed).toContain(id);
  });
});

describe("400, never a 500 and never a wider answer", () => {
  it.each([
    "limit=0",
    "limit=101",
    "limit=1.5",
    "limit=ten",
    "cursor=nonsense",
    `cursor=${"a".repeat(400)}`,
    "requestStatus=deleted",
    "type=Vacation",
    "from=2026-02-31",
    "to=soon",
    "from=2027-02-01&to=2027-01-01",
  ])("%s", async (params) => {
    const { status, body } = await get(`scope=mine&${params}`);
    expect(status).toBe(400);
    expect(body).toMatchObject({ success: false, error: { code: "VALIDATION_ERROR" } });
  });

  it("a cursor from other filters, or from the other list, is 400", async () => {
    const { body } = await get("scope=mine&limit=1");
    const cursor = body.data.nextCursor;
    expect((await get(`scope=mine&requestStatus=approved&cursor=${cursor}`)).status).toBe(400);
    as(ben, "manager");
    expect((await get(`scope=team&cursor=${cursor}`)).status).toBe(400);
  });

  it("the role and session checks come first", async () => {
    expect((await get("scope=team&limit=zzz")).status).toBe(403);
    getSession.mockResolvedValue(null);
    expect((await get("scope=mine&limit=1")).status).toBe(401);
  });
});

describe("OpenAPI describes it", () => {
  it("lists every query parameter, all optional but scope, and nextCursor on both answers", () => {
    const doc = buildOpenApiDocument() as unknown as {
      paths: Record<string, { get: { parameters: { name: string; required: boolean }[] } }>;
      components: { schemas: Record<string, { properties: object; required?: string[] }> };
    };
    const params = doc.paths["/api/leave-requests"]!.get.parameters;
    expect(params.map((p) => p.name)).toEqual(
      "scope status requestStatus person type from to limit cursor".split(" "),
    );
    expect(params.filter((p) => p.required).map((p) => p.name)).toEqual(["scope"]);
    for (const name of ["MyLeaveContext", "TeamQueue"]) {
      const schema = doc.components.schemas[name]!;
      expect(schema.properties).toHaveProperty("nextCursor");
      expect(schema.required).not.toContain("nextCursor");
    }
  });
});
