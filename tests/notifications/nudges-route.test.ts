import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { isPublicPath } from "@/lib/auth/roles";
import { logger } from "@/lib/logger";

/**
 * TASK-037 — /api/jobs/notifications: Bearer auth BEFORE any data access (service spy),
 * envelope, no-store, public at its exact path only. Mirrors tests/accrual/route.test.ts.
 */
const runNotificationNudges = vi.fn();
const getNudgeDeps = vi.fn(() => ({ store: {} }));
vi.mock("@/lib/notifications", () => ({
  getNudgeDeps: () => getNudgeDeps(),
  runNotificationNudges: (...a: unknown[]) => runNotificationNudges(...a),
}));
const { GET, POST } = await import("@/app/api/jobs/notifications/route");

const SECRET = "s3cret-value-for-tests";
const call = (method: "GET" | "POST", headers: Record<string, string> = {}) =>
  (method === "GET" ? GET : POST)(
    new NextRequest("http://localhost/api/jobs/notifications", { method, headers }),
    undefined,
  );
const OK = { approvalReminders: 2, resolutionReminders: 1, accrualAlerts: 0 };

beforeEach(() => {
  vi.stubEnv("CRON_SECRET", SECRET);
  runNotificationNudges.mockReset();
  getNudgeDeps.mockClear();
  runNotificationNudges.mockResolvedValue(OK);
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe("/api/jobs/notifications", () => {
  it.each(["GET", "POST"] as const)(
    "%s with the right Bearer → 200, no-store, counts",
    async (m) => {
      const res = await call(m, { authorization: `Bearer ${SECRET}` });
      expect(res.status).toBe(200);
      expect(res.headers.get("cache-control")).toBe("no-store");
      expect(await res.json()).toEqual({ success: true, data: OK });
      expect(runNotificationNudges).toHaveBeenCalledTimes(1);
    },
  );

  it.each([
    ["missing header", {}],
    ["wrong secret", { authorization: "Bearer nope" }],
    ["prefix of the secret", { authorization: `Bearer ${SECRET.slice(0, -1)}` }],
    ["wrong scheme", { authorization: `Basic ${SECRET}` }],
  ])("401 for %s — no store is built, the job never runs", async (_l, headers) => {
    for (const m of ["GET", "POST"] as const) {
      const res = await call(m, headers);
      expect(res.status).toBe(401);
      expect((await res.json()).error.code).toBe("UNAUTHENTICATED");
    }
    expect(getNudgeDeps).not.toHaveBeenCalled();
    expect(runNotificationNudges).not.toHaveBeenCalled();
  });

  it("fails CLOSED when CRON_SECRET is not configured", async () => {
    vi.stubEnv("CRON_SECRET", "");
    const error = vi.spyOn(logger, "error");
    const res = await call("GET", { authorization: "Bearer " });
    expect(res.status).toBe(401);
    expect(runNotificationNudges).not.toHaveBeenCalled();
    expect(error).toHaveBeenCalled();
  });

  it("is public in the proxy only at its exact path (cron has no session cookie)", () => {
    expect(isPublicPath("/api/jobs/notifications")).toBe(true);
    expect(isPublicPath("/api/jobs")).toBe(false);
    expect(isPublicPath("/api/jobs/notification")).toBe(false);
  });
});
