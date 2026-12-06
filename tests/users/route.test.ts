import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AppError } from "@/lib/api/errors";

/** TASK-043 — the user routes need a session (401 before any service) and pass errors on. */
const getSession = vi.fn();
const svc = {
  listUsersForAdmin: vi.fn(),
  createUser: vi.fn(),
  updateUser: vi.fn(),
  deactivateUser: vi.fn(),
  reactivateUser: vi.fn(),
};
vi.mock("@/lib/auth/session", () => ({ getSession: () => getSession() }));
vi.mock("@/lib/users", () => ({
  getUserAdminDeps: () => ({ store: {} }),
  listUsersForAdmin: (...a: unknown[]) => svc.listUsersForAdmin(...a),
  createUser: (...a: unknown[]) => svc.createUser(...a),
  updateUser: (...a: unknown[]) => svc.updateUser(...a),
  deactivateUser: (...a: unknown[]) => svc.deactivateUser(...a),
  reactivateUser: (...a: unknown[]) => svc.reactivateUser(...a),
}));
const list = await import("@/app/api/users/route");
const one = await import("@/app/api/users/[id]/route");
const deactivate = await import("@/app/api/users/[id]/deactivate/route");
const reactivate = await import("@/app/api/users/[id]/reactivate/route");

const ID = "00000000-0000-4000-8000-000000000101";
const ctx = { params: Promise.resolve({ id: ID }) } as never;
const req = (method: string, body?: unknown) =>
  new NextRequest(`http://localhost/api/users/${ID}`, {
    method,
    body: body === undefined ? undefined : JSON.stringify(body),
    headers: { "content-type": "application/json" },
  });

beforeEach(() => {
  getSession.mockReset().mockResolvedValue({ userId: "hr", role: "hr_admin", name: "Carla" });
  for (const f of Object.values(svc)) f.mockReset().mockResolvedValue({ ok: 1 });
});

describe("/api/users", () => {
  it("GET 200, POST 201, PATCH / deactivate / reactivate 200 — the path id reaches the service", async () => {
    expect((await list.GET(req("GET"), undefined as never)).status).toBe(200);
    expect((await list.POST(req("POST", { name: "N" }), undefined as never)).status).toBe(201);
    expect((await one.PATCH(req("PATCH", { role: "manager" }), ctx)).status).toBe(200);
    expect((await deactivate.POST(req("POST", { reassignTo: null }), ctx)).status).toBe(200);
    expect((await reactivate.POST(req("POST"), ctx)).status).toBe(200);
    expect(svc.updateUser).toHaveBeenCalledWith(
      expect.objectContaining({ role: "hr_admin" }),
      ID,
      { role: "manager" },
      expect.anything(),
    );
  });

  it("401 without a session — no service is called", async () => {
    getSession.mockResolvedValue(null);
    expect((await list.GET(req("GET"), undefined as never)).status).toBe(401);
    expect((await list.POST(req("POST", {}), undefined as never)).status).toBe(401);
    expect((await one.PATCH(req("PATCH", {}), ctx)).status).toBe(401);
    expect((await deactivate.POST(req("POST", {}), ctx)).status).toBe(401);
    expect((await reactivate.POST(req("POST"), ctx)).status).toBe(401);
    for (const f of Object.values(svc)) expect(f).not.toHaveBeenCalled();
  });

  it("the service's 403 / 409 reach the client", async () => {
    svc.updateUser.mockRejectedValue(new AppError("FORBIDDEN", "You can't change your own role."));
    expect((await one.PATCH(req("PATCH", { role: "employee" }), ctx)).status).toBe(403);
    svc.deactivateUser.mockRejectedValue(
      new AppError("CONFLICT", "There must be at least one active HR Admin."),
    );
    expect((await deactivate.POST(req("POST", {}), ctx)).status).toBe(409);
  });
});
