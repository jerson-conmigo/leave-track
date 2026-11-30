import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AppError } from "@/lib/api/errors";

/** TASK-038 — /api/holidays: a session is required; the service's AppErrors become envelopes. */
const getSession = vi.fn();
const addHoliday = vi.fn();
const removeHoliday = vi.fn();
const listHolidays = vi.fn();
vi.mock("@/lib/auth/session", () => ({ getSession: () => getSession() }));
vi.mock("@/lib/holidays", () => ({
  getHolidayDeps: () => ({ store: {} }),
  addHoliday: (...a: unknown[]) => addHoliday(...a),
  removeHoliday: (...a: unknown[]) => removeHoliday(...a),
}));
vi.mock("@/lib/data/repositories", () => ({ repository: { listHolidays: () => listHolidays() } }));
const { GET, POST } = await import("@/app/api/holidays/route");
const { POST: REMOVE } = await import("@/app/api/holidays/[id]/remove/route");

const HR = { userId: "00000000-0000-4000-8000-000000000001", role: "hr_admin", name: "Carla" };
const ID = "80000000-0000-4000-8000-000000000001";
const req = (method: string, url: string, body?: unknown) =>
  new NextRequest(`http://localhost${url}`, {
    method,
    body: body === undefined ? undefined : JSON.stringify(body),
    headers: { "content-type": "application/json" },
  });

beforeEach(() => {
  getSession.mockReset().mockResolvedValue(HR);
  addHoliday.mockReset().mockResolvedValue({ holiday: { id: ID } });
  removeHoliday.mockReset().mockResolvedValue({ holiday: { id: ID } });
  listHolidays.mockReset().mockResolvedValue([{ id: ID }]);
});

describe("/api/holidays", () => {
  it("GET → 200 { holidays } for any signed-in user; 401 without a session", async () => {
    const res = await GET(req("GET", "/api/holidays"), undefined as never);
    expect(res.status).toBe(200);
    expect((await res.json()).data).toEqual({ holidays: [{ id: ID }] });
    getSession.mockResolvedValue(null);
    expect((await GET(req("GET", "/api/holidays"), undefined as never)).status).toBe(401);
  });

  it("POST → 201; 401 before the service; a service 409 passes through", async () => {
    expect((await POST(req("POST", "/api/holidays", {}), undefined as never)).status).toBe(201);
    addHoliday.mockRejectedValue(
      new AppError("CONFLICT", "There's already a holiday on that date."),
    );
    expect((await POST(req("POST", "/api/holidays", {}), undefined as never)).status).toBe(409);
    getSession.mockResolvedValue(null);
    addHoliday.mockClear();
    expect((await POST(req("POST", "/api/holidays", {}), undefined as never)).status).toBe(401);
    expect(addHoliday).not.toHaveBeenCalled();
  });

  it("POST /:id/remove → 200 with the path id", async () => {
    const ctx = { params: Promise.resolve({ id: ID }) };
    const res = await REMOVE(req("POST", `/api/holidays/${ID}/remove`), ctx as never);
    expect(res.status).toBe(200);
    expect(removeHoliday).toHaveBeenCalledWith(HR, { id: ID }, expect.anything());
  });
});
