import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AppError } from "@/lib/api/errors";

/** TASK-040 — the settings routes need a session (401 before any service) and pass errors on. */
const getSession = vi.fn();
const svc = { getHrSettings: vi.fn(), updateSetting: vi.fn() };
vi.mock("@/lib/auth/session", () => ({ getSession: () => getSession() }));
vi.mock("@/lib/settings", () => ({
  getSettingsDeps: () => ({ store: {} }),
  getHrSettings: (...a: unknown[]) => svc.getHrSettings(...a),
  updateSetting: (...a: unknown[]) => svc.updateSetting(...a),
}));
const list = await import("@/app/api/settings/route");
const one = await import("@/app/api/settings/[key]/route");

const ctx = { params: Promise.resolve({ key: "max_request_days" }) } as never;
const put = (body: unknown) =>
  new NextRequest("http://localhost/api/settings/max_request_days", {
    method: "PUT",
    body: JSON.stringify(body),
    headers: { "content-type": "application/json" },
  });

beforeEach(() => {
  getSession.mockReset().mockResolvedValue({ userId: "hr", role: "hr_admin", name: "Carla" });
  svc.getHrSettings.mockReset().mockResolvedValue({ values: {}, isSet: {}, changes: [] });
  svc.updateSetting.mockReset().mockResolvedValue({ key: "max_request_days", value: 60 });
});

describe("/api/settings", () => {
  it("GET 200 and PUT 200, with the path key and body passed to the service", async () => {
    const res = await list.GET(
      new NextRequest("http://localhost/api/settings"),
      undefined as never,
    );
    expect(res.status).toBe(200);
    expect(res.headers.get("Cache-Control")).toBe("private, no-store");
    expect((await one.PUT(put({ value: 60 }), ctx)).status).toBe(200);
    expect(svc.updateSetting).toHaveBeenCalledWith(
      expect.objectContaining({ role: "hr_admin" }),
      "max_request_days",
      { value: 60 },
      expect.anything(),
    );
  });

  it("401 without a session — no service is called", async () => {
    getSession.mockResolvedValue(null);
    expect(
      (await list.GET(new NextRequest("http://localhost/api/settings"), undefined as never)).status,
    ).toBe(401);
    expect((await one.PUT(put({ value: 60 }), ctx)).status).toBe(401);
    expect(svc.getHrSettings).not.toHaveBeenCalled();
    expect(svc.updateSetting).not.toHaveBeenCalled();
  });

  it("the service's 403 / 400 reach the client", async () => {
    svc.getHrSettings.mockRejectedValue(new AppError("FORBIDDEN", "Only HR Admins…"));
    expect(
      (await list.GET(new NextRequest("http://localhost/api/settings"), undefined as never)).status,
    ).toBe(403);
    svc.updateSetting.mockRejectedValue(new AppError("VALIDATION_ERROR", "Enter a whole number…"));
    expect((await one.PUT(put({ value: 999 }), ctx)).status).toBe(400);
  });
});
