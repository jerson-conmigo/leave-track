import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AppError } from "@/lib/api/errors";

/** TASK-038 Phase B — the routes need a session (401 before any service runs) and pass errors on. */
const getSession = vi.fn();
const svc = {
  submitWorkRequest: vi.fn(),
  decideWorkRequest: vi.fn(),
  cancelWorkRequest: vi.fn(),
  processPayrollRecord: vi.fn(),
  listOpenConflicts: vi.fn(), // TASK-060
  recordConflictException: vi.fn(), // TASK-060
};
vi.mock("@/lib/auth/session", () => ({ getSession: () => getSession() }));
vi.mock("@/lib/work-requests", () => ({
  getWorkRequestDeps: () => ({ store: {} }),
  submitWorkRequest: (...a: unknown[]) => svc.submitWorkRequest(...a),
  decideWorkRequest: (...a: unknown[]) => svc.decideWorkRequest(...a),
  cancelWorkRequest: (...a: unknown[]) => svc.cancelWorkRequest(...a),
  processPayrollRecord: (...a: unknown[]) => svc.processPayrollRecord(...a),
  listOpenConflicts: (...a: unknown[]) => svc.listOpenConflicts(...a),
  recordConflictException: (...a: unknown[]) => svc.recordConflictException(...a),
}));
vi.mock("@/lib/data/repositories", () => ({
  repository: { listMyWorkRequests: vi.fn().mockResolvedValue([]) },
}));
const list = await import("@/app/api/work-requests/route");
const decision = await import("@/app/api/work-requests/[id]/decision/route");
const cancel = await import("@/app/api/work-requests/[id]/cancel/route");
const processed = await import("@/app/api/payroll-records/[id]/processed/route");
const conflicts = await import("@/app/api/work-requests/conflicts/route");
const exceptions = await import("@/app/api/work-requests/conflict-exceptions/route");

const ID = "90000000-0000-4000-8000-000000000001";
const ctx = { params: Promise.resolve({ id: ID }) } as never;
const post = (url: string, body: unknown = {}) =>
  new NextRequest(`http://localhost${url}`, {
    method: "POST",
    body: JSON.stringify(body),
    headers: { "content-type": "application/json" },
  });

beforeEach(() => {
  getSession.mockReset().mockResolvedValue({ userId: "u", role: "employee", name: "Ana" });
  for (const f of Object.values(svc)) f.mockReset().mockResolvedValue({ ok: 1 });
});

describe("/api/work-requests and /api/payroll-records", () => {
  it("201 on submit; 200 on GET, decision, cancel and processed", async () => {
    expect((await list.POST(post("/api/work-requests"), undefined as never)).status).toBe(201);
    expect(
      (await list.GET(new NextRequest("http://localhost/api/work-requests"), undefined as never))
        .status,
    ).toBe(200);
    expect((await decision.POST(post(`/api/work-requests/${ID}/decision`), ctx)).status).toBe(200);
    expect((await cancel.POST(post(`/api/work-requests/${ID}/cancel`), ctx)).status).toBe(200);
    expect((await processed.POST(post(`/api/payroll-records/${ID}/processed`), ctx)).status).toBe(
      200,
    );
    expect(svc.decideWorkRequest).toHaveBeenCalledWith(
      expect.anything(),
      ID,
      {},
      expect.anything(),
    );
  });

  it("401 without a session — no service is called", async () => {
    getSession.mockResolvedValue(null);
    expect((await list.POST(post("/api/work-requests"), undefined as never)).status).toBe(401);
    expect((await decision.POST(post(`/api/work-requests/${ID}/decision`), ctx)).status).toBe(401);
    expect((await processed.POST(post(`/api/payroll-records/${ID}/processed`), ctx)).status).toBe(
      401,
    );
    for (const f of Object.values(svc)) expect(f).not.toHaveBeenCalled();
  });

  it("a service 403 / 409 reaches the client as the error envelope", async () => {
    svc.decideWorkRequest.mockRejectedValue(
      new AppError("FORBIDDEN", "You can't decide your own work request."),
    );
    expect((await decision.POST(post(`/api/work-requests/${ID}/decision`), ctx)).status).toBe(403);
    svc.submitWorkRequest.mockRejectedValue(new AppError("CONFLICT", "dup"));
    expect((await list.POST(post("/api/work-requests"), undefined as never)).status).toBe(409);
  });
});

describe("TASK-060 — /api/work-requests/conflicts and /conflict-exceptions (HR)", () => {
  it("200 on GET conflicts; 201 on POST exception, with the session and body passed through", async () => {
    getSession.mockResolvedValue({ userId: "hr", role: "hr_admin", name: "Carla" });
    const res = await conflicts.GET(
      new NextRequest("http://localhost/api/work-requests/conflicts"),
      undefined as never,
    );
    expect(res.status).toBe(200);
    expect(res.headers.get("Cache-Control")).toBe("private, no-store");
    const body = { userId: "u", workDate: "2027-03-10", disposition: "keep_both", reason: "Why" };
    expect(
      (
        await exceptions.POST(
          post("/api/work-requests/conflict-exceptions", body),
          undefined as never,
        )
      ).status,
    ).toBe(201);
    expect(svc.recordConflictException).toHaveBeenCalledWith(
      expect.objectContaining({ userId: "hr", role: "hr_admin" }),
      body,
      expect.anything(),
    );
  });

  it("401 without a session — no service is called", async () => {
    getSession.mockResolvedValue(null);
    expect(
      (
        await conflicts.GET(
          new NextRequest("http://localhost/api/work-requests/conflicts"),
          undefined as never,
        )
      ).status,
    ).toBe(401);
    expect(
      (await exceptions.POST(post("/api/work-requests/conflict-exceptions"), undefined as never))
        .status,
    ).toBe(401);
    expect(svc.listOpenConflicts).not.toHaveBeenCalled();
    expect(svc.recordConflictException).not.toHaveBeenCalled();
  });

  it("the service's 403 / 409 reach the client (non-HR, own date, already recorded)", async () => {
    svc.listOpenConflicts.mockRejectedValue(new AppError("FORBIDDEN", "Only HR Admins…"));
    expect(
      (
        await conflicts.GET(
          new NextRequest("http://localhost/api/work-requests/conflicts"),
          undefined as never,
        )
      ).status,
    ).toBe(403);
    svc.recordConflictException.mockRejectedValue(new AppError("CONFLICT", "Already recorded."));
    expect(
      (await exceptions.POST(post("/api/work-requests/conflict-exceptions"), undefined as never))
        .status,
    ).toBe(409);
  });
});
