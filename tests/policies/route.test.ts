import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AppError } from "@/lib/api/errors";

/**
 * TASK-039 — the policy routes: a session is required (401 before the service runs), the
 * service's AppErrors become the error envelope, success is 201 / 200 with no-store.
 */
const getSession = vi.fn();
const schedulePolicy = vi.fn();
const withdrawPolicy = vi.fn();
vi.mock("@/lib/auth/session", () => ({ getSession: () => getSession() }));
vi.mock("@/lib/policies", () => ({
  getPolicyDeps: () => ({ store: {} }),
  schedulePolicy: (...a: unknown[]) => schedulePolicy(...a),
  withdrawPolicy: (...a: unknown[]) => withdrawPolicy(...a),
}));
const { POST: schedule } = await import("@/app/api/policies/route");
const { POST: withdraw } = await import("@/app/api/policies/versions/[id]/withdraw/route");

const HR = { userId: "00000000-0000-4000-8000-000000000001", role: "hr_admin", name: "Carla" };
const VERSION = "40000000-0000-4000-8000-000000000001";
const post = (url: string, body?: unknown) =>
  new NextRequest(`http://localhost${url}`, {
    method: "POST",
    body: body === undefined ? undefined : JSON.stringify(body),
    headers: { "content-type": "application/json" },
  });
const ctx = { params: Promise.resolve({ id: VERSION }) };

beforeEach(() => {
  getSession.mockReset().mockResolvedValue(HR);
  schedulePolicy.mockReset().mockResolvedValue({ version: { id: VERSION }, warnings: [] });
  withdrawPolicy.mockReset().mockResolvedValue({ version: { id: VERSION } });
});

describe("POST /api/policies", () => {
  it("201 with { version, warnings }, no-store", async () => {
    const res = await schedule(post("/api/policies", { any: 1 }), undefined as never);
    expect(res.status).toBe(201);
    expect(res.headers.get("cache-control")).toBe("private, no-store");
    expect((await res.json()).data).toEqual({ version: { id: VERSION }, warnings: [] });
  });

  it("401 without a session — the service never runs", async () => {
    getSession.mockResolvedValue(null);
    const res = await schedule(post("/api/policies", {}), undefined as never);
    expect(res.status).toBe(401);
    expect(schedulePolicy).not.toHaveBeenCalled();
  });

  it("a non-JSON body is a 400; a service 409 is passed through", async () => {
    const bad = new NextRequest("http://localhost/api/policies", { method: "POST", body: "nope" });
    expect((await schedule(bad, undefined as never)).status).toBe(400);
    schedulePolicy.mockRejectedValue(
      new AppError("CONFLICT", "That month has already been accrued."),
    );
    const res = await schedule(post("/api/policies", {}), undefined as never);
    expect(res.status).toBe(409);
    expect((await res.json()).error.code).toBe("CONFLICT");
  });
});

describe("POST /api/policies/versions/:id/withdraw", () => {
  it("200 and passes the path id; 401 without a session", async () => {
    const res = await withdraw(post(`/api/policies/versions/${VERSION}/withdraw`), ctx as never);
    expect(res.status).toBe(200);
    expect(withdrawPolicy).toHaveBeenCalledWith(HR, { versionId: VERSION }, expect.anything());
    getSession.mockResolvedValue(null);
    expect(
      (await withdraw(post(`/api/policies/versions/${VERSION}/withdraw`), ctx as never)).status,
    ).toBe(401);
  });
});
