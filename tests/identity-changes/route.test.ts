import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AppError } from "@/lib/api/errors";

/** TASK-045 — the identity-change and photo routes need a session (401 before any service). */
const getSession = vi.fn();
const svc = {
  listMyIdentityChanges: vi.fn(),
  requestIdentityChange: vi.fn(),
  cancelIdentityChange: vi.fn(),
  sendEmailConfirmation: vi.fn(),
  listIdentityQueue: vi.fn(),
  decideIdentityChange: vi.fn(),
  overrideName: vi.fn(),
  getPhoto: vi.fn(),
  uploadPhoto: vi.fn(),
  removePhoto: vi.fn(),
};
vi.mock("@/lib/auth/session", () => ({ getSession: () => getSession() }));
vi.mock("@/lib/data/repositories", () => ({
  repository: { getUserById: async (id: string) => ({ id, name: "Ana Reyes" }) },
}));
vi.mock("@/lib/identity-changes", () => ({
  getIdentityChangeDeps: () => ({}),
  getIdentityChangeStore: () => ({}),
  ...Object.fromEntries(
    [
      "listMyIdentityChanges",
      "requestIdentityChange",
      "cancelIdentityChange",
      "sendEmailConfirmation",
      "listIdentityQueue",
      "decideIdentityChange",
      "overrideName",
    ].map((k) => [k, (...a: unknown[]) => svc[k as keyof typeof svc](...a)]),
  ),
}));
vi.mock("@/lib/photos", () => ({
  getPhotoDeps: () => ({}),
  getPhoto: (...a: unknown[]) => svc.getPhoto(...a),
  uploadPhoto: (...a: unknown[]) => svc.uploadPhoto(...a),
  removePhoto: (...a: unknown[]) => svc.removePhoto(...a),
}));
vi.mock("next/headers", () => ({ cookies: async () => ({ getAll: () => [], set: () => {} }) }));

const mine = await import("@/app/api/profile/identity-changes/route");
const cancel = await import("@/app/api/profile/identity-changes/[id]/cancel/route");
const send = await import("@/app/api/profile/identity-changes/[id]/send-confirmation/route");
const queue = await import("@/app/api/identity-changes/route");
const decide = await import("@/app/api/identity-changes/[id]/route");
const name = await import("@/app/api/users/[id]/name/route");
const photo = await import("@/app/api/users/[id]/photo/route");

const ID = "00000000-0000-4000-8000-000000000101";
const ctx = { params: Promise.resolve({ id: ID }) } as never;
const json = (method: string, body?: unknown) =>
  new NextRequest(`http://localhost/api/x/${ID}`, {
    method,
    body: body === undefined ? undefined : JSON.stringify(body),
    headers: { "content-type": "application/json" },
  });
const PNG = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 1, 2, 3]);

beforeEach(() => {
  getSession.mockReset().mockResolvedValue({ userId: "u", role: "hr_admin", email: "a@b.c" });
  for (const f of Object.values(svc)) f.mockReset().mockResolvedValue({ ok: 1 });
});

describe("identity change and photo routes (TASK-045)", () => {
  it("401 without a session — no service is called", async () => {
    getSession.mockResolvedValue(null);
    const none = undefined as never;
    const statuses = [
      await mine.GET(json("GET"), none),
      await mine.POST(json("POST", {}), none),
      await cancel.POST(json("POST"), ctx),
      await send.POST(json("POST"), ctx),
      await queue.GET(json("GET"), none),
      await decide.POST(json("POST", {}), ctx),
      await name.PATCH(json("PATCH", {}), ctx),
      await photo.GET(json("GET"), ctx),
      await photo.PUT(json("PUT"), ctx),
      await photo.DELETE(json("DELETE"), ctx),
    ].map((r) => r.status);
    expect(statuses.every((s) => s === 401)).toBe(true);
    for (const f of Object.values(svc)) expect(f).not.toHaveBeenCalled();
  });

  it("success statuses; the path id and body reach the services; errors pass through", async () => {
    expect((await mine.GET(json("GET"), undefined as never)).status).toBe(200);
    expect((await mine.POST(json("POST", { kind: "name" }), undefined as never)).status).toBe(201);
    expect((await cancel.POST(json("POST"), ctx)).status).toBe(200);
    expect((await send.POST(json("POST"), ctx)).status).toBe(200);
    expect((await queue.GET(json("GET"), undefined as never)).status).toBe(200);
    expect((await decide.POST(json("POST", { decision: "approve" }), ctx)).status).toBe(200);
    expect(svc.decideIdentityChange).toHaveBeenCalledWith(
      expect.anything(),
      ID,
      { decision: "approve" },
      expect.anything(),
    );
    expect((await name.PATCH(json("PATCH", { firstName: "A" }), ctx)).status).toBe(200);
    svc.decideIdentityChange.mockRejectedValue(new AppError("FORBIDDEN", "Not yours."));
    expect((await decide.POST(json("POST", {}), ctx)).status).toBe(403);
  });

  it("GET photo: the stored type, nosniff, inline, private cache, ETag → 304", async () => {
    svc.getPhoto.mockResolvedValue({
      content: PNG,
      mime: "image/png",
      updatedAt: "2026-12-01T00:00:00.000Z",
    });
    const res = await photo.GET(json("GET"), ctx);
    expect(res.status).toBe(200);
    expect(Object.fromEntries(res.headers)).toMatchObject({
      "content-type": "image/png",
      "x-content-type-options": "nosniff",
      "content-disposition": "inline",
      "cache-control": "private, max-age=300",
    });
    expect(new Uint8Array(await res.arrayBuffer())).toEqual(PNG);
    const again = await photo.GET(
      new NextRequest(`http://localhost/x`, {
        headers: { "if-none-match": res.headers.get("etag")! },
      }),
      ctx,
    );
    expect(again.status).toBe(304);
    svc.getPhoto.mockRejectedValue(new AppError("NOT_FOUND", "No photo."));
    expect((await photo.GET(json("GET"), ctx)).status).toBe(404);
  });

  it("PUT photo: multipart `file` reaches the service; missing or over 512 KB → 400 first", async () => {
    const put = (file?: Blob) => {
      const form = new FormData();
      if (file) form.set("file", file, "x.png");
      return new NextRequest(`http://localhost/x`, { method: "PUT", body: form });
    };
    expect((await photo.PUT(put(new Blob([PNG])), ctx)).status).toBe(200);
    expect(svc.uploadPhoto).toHaveBeenCalledWith(expect.anything(), ID, PNG, expect.anything());
    svc.uploadPhoto.mockClear();
    expect((await photo.PUT(put(), ctx)).status).toBe(400);
    expect((await photo.PUT(put(new Blob([new Uint8Array(512 * 1024 + 1)])), ctx)).status).toBe(
      400,
    );
    expect(svc.uploadPhoto).not.toHaveBeenCalled();
    expect((await photo.DELETE(json("DELETE"), ctx)).status).toBe(200);
  });
});
