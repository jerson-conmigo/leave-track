import type { PGlite } from "@electric-sql/pglite";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { isAppError } from "@/lib/api/errors";
import { navItemsFor, REQUESTER_HREFS } from "@/components/layout/nav-items";
import { USER_IDS } from "@/lib/data/mock/fixtures";
import { mockRepository } from "@/lib/data/mock/repository";
import { mockDb, resetMockDb } from "@/lib/data/mock/store";
import { createPostgresRepository } from "@/lib/data/postgres-repository";
import type { LeaveRepository } from "@/lib/data/repositories";
import { toAppError } from "@/lib/db/errors";
import { memoryPhotoStore } from "@/lib/photos/memory-store";
import { createPostgresPhotoStore } from "@/lib/photos/postgres-store";
import { getPhoto, removePhoto, uploadPhoto } from "@/lib/photos/service";
import type { PhotoStore } from "@/lib/photos/store";
import { detectPhotoMime } from "@/lib/photos/validation";
import { memoryUserAdminStore } from "@/lib/users/memory-store";
import { createPostgresUserAdminStore } from "@/lib/users/postgres-store";
import { updateUser } from "@/lib/users/service";
import type { UserAdminStore } from "@/lib/users/store";
import { closeAfterEachTest, createTestDb } from "../db/helpers";

/**
 * TASK-045 — AC5 profile photos (type by content, ≤ 512 KB, self or HR, audited, HR's changes
 * notify) and AC6 / Phase D (nobody can approve you → no leave pages), on BOTH stores.
 */
const { carla, ben, ana } = USER_IDS;
const HR = { userId: carla, role: "hr_admin" as const };
const ANA = { userId: ana, role: "employee" as const };
const PNG = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 13]);
const JPEG = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0, 16]);
const WEBP = new Uint8Array([0x52, 0x49, 0x46, 0x46, 1, 0, 0, 0, 0x57, 0x45, 0x42, 0x50]);
const SVG = new TextEncoder().encode('<svg xmlns="http://www.w3.org/2000/svg"><script/></svg>');
const EXE = new Uint8Array([0x4d, 0x5a, 0x90, 0x00]); // "MZ" — a renamed .exe
const GIF = new TextEncoder().encode("GIF89a....");

type Backend = {
  store: PhotoStore;
  repo: LeaveRepository;
  users: UserAdminStore;
  audit: () => Promise<{ action: string; actor: string | null }[]>;
  notified: () => Promise<{ recipient: string; type: string }[]>;
  db?: PGlite;
};
const track = closeAfterEachTest();
async function postgres(): Promise<Backend> {
  const made = await createTestDb();
  const db = track(made.db);
  return {
    store: createPostgresPhotoStore(made.sql),
    repo: createPostgresRepository(made.sql),
    users: createPostgresUserAdminStore(made.sql),
    audit: async () =>
      (
        await db.query<{ action: string; actor: string | null }>(
          `select action, actor_id actor from user_admin_events
            where action like 'photo%' order by seq`,
        )
      ).rows,
    notified: async () =>
      (
        await db.query<{ recipient: string; type: string }>(
          `select recipient_id recipient, type from notifications order by created_at`,
        )
      ).rows,
    db,
  };
}
async function memory(): Promise<Backend> {
  resetMockDb();
  return {
    store: memoryPhotoStore,
    repo: mockRepository,
    users: memoryUserAdminStore,
    audit: async () =>
      mockDb.userAdminEvents
        .filter((e) => e.action.startsWith("photo"))
        .map((e) => ({ action: e.action, actor: e.actorId })),
    notified: async () =>
      mockDb.notifications.map((n) => ({ recipient: n.recipientId, type: n.type })),
  };
}
afterEach(() => resetMockDb());

async function failure(p: Promise<unknown>) {
  const e = await p.then(
    () => null,
    (err: unknown) => err,
  );
  expect(e, "expected a rejection").not.toBeNull();
  const known = isAppError(e) ? e : toAppError(e);
  return { status: known!.status, message: known!.message };
}

describe("detectPhotoMime — by content, never by name", () => {
  it.each([
    ["PNG", PNG, "image/png"],
    ["JPEG", JPEG, "image/jpeg"],
    ["WebP", WEBP, "image/webp"],
    ["SVG (scriptable)", SVG, null],
    ["a renamed .exe", EXE, null],
    ["GIF", GIF, null],
    ["empty", new Uint8Array(), null],
  ])("%s → %s", (_l, bytes, mime) => expect(detectPhotoMime(bytes)).toBe(mime));
});

describe.each<[string, () => Promise<Backend>]>([
  ["postgres", postgres],
  ["memory", memory],
])("%s store — photos and Phase D (TASK-045)", (_name, make) => {
  let b: Backend;
  beforeEach(async () => {
    b = await make();
  });
  const deps = () => ({
    store: b.store,
    userExists: async (id: string) => (await b.users.getUser(id)) !== null,
  });

  it("AC5: your own photo — upload, replace, remove; audited; no notification to yourself", async () => {
    await uploadPhoto(ANA, ana, PNG, deps());
    expect(await getPhoto(ANA, ana, deps())).toMatchObject({ mime: "image/png", content: PNG });
    await uploadPhoto(ANA, ana, JPEG, deps());
    expect((await getPhoto(ANA, ana, deps())).mime).toBe("image/jpeg");
    expect((await b.store.withPhotos([ana, ben])).has(ana)).toBe(true);
    await removePhoto(ANA, ana, deps());
    expect((await failure(getPhoto(ANA, ana, deps()))).status).toBe(404);
    expect((await failure(removePhoto(ANA, ana, deps()))).status).toBe(404);
    expect(await b.audit()).toEqual([
      { action: "photo_changed", actor: ana },
      { action: "photo_changed", actor: ana },
      { action: "photo_removed", actor: ana },
    ]);
    expect(await b.notified()).toEqual([]);
  });

  it("AC5: only PNG / JPEG / WebP by content, up to 512 KB", async () => {
    for (const bad of [SVG, EXE, GIF]) {
      expect(await failure(uploadPhoto(ANA, ana, bad, deps()))).toEqual({
        status: 400,
        message: "Choose a PNG, JPEG or WebP image.",
      });
    }
    const big = new Uint8Array(512 * 1024 + 1);
    big.set(PNG);
    expect((await failure(uploadPhoto(ANA, ana, big, deps()))).message).toBe(
      "Choose an image of 512 KB or less.",
    );
    const max = new Uint8Array(512 * 1024);
    max.set(PNG);
    await uploadPhoto(ANA, ana, max, deps());
  });

  it("AC5: HR may change anyone's photo (they're notified); others may not", async () => {
    expect((await failure(uploadPhoto(ANA, ben, PNG, deps()))).status).toBe(403);
    expect(
      (await failure(uploadPhoto({ userId: ben, role: "manager" }, ana, PNG, deps()))).status,
    ).toBe(403);
    await uploadPhoto(HR, ana, PNG, deps());
    await removePhoto(HR, ana, deps());
    expect(await b.audit()).toEqual([
      { action: "photo_changed", actor: carla },
      { action: "photo_removed", actor: carla },
    ]);
    expect(await b.notified()).toEqual([
      { recipient: ana, type: "identity_change.applied" },
      { recipient: ana, type: "identity_change.applied" },
    ]);
    expect(
      (await failure(uploadPhoto(HR, "00000000-0000-4000-8000-00000000ffff", PNG, deps()))).status,
    ).toBe(404);
  });

  it("AC6: the only HR Admin can't be approved (no leave pages); with an HR peer they can", async () => {
    expect(await b.repo.canBeApproved(carla)).toBe(false);
    expect(await b.repo.canBeApproved(ana)).toBe(true);
    await updateUser(HR, ben, { role: "hr_admin" }, { store: b.users });
    expect(await b.repo.canBeApproved(carla)).toBe(true);
  });
});

describe("postgres only — the database checks the photo", () => {
  it("size and type checks hold with the service bypassed", async () => {
    const made = await createTestDb();
    const db = track(made.db);
    await expect(
      db.query(
        `insert into user_photos (user_id, content, mime) values ($1, $2, 'image/svg+xml')`,
        [ana, PNG],
      ),
    ).rejects.toMatchObject({ constraint: "user_photos_mime_valid" });
    await expect(
      db.query(`insert into user_photos (user_id, content, mime) values ($1, $2, 'image/png')`, [
        ana,
        new Uint8Array(524289),
      ]),
    ).rejects.toMatchObject({ constraint: "user_photos_size" });
  });
});

describe("AC6 — the nav hides your own leave pages when nobody can approve you", () => {
  it("HR Admin without an approver keeps Manage, loses New request / My requests / Balance / Weekend work", () => {
    const hrefs = (canRequest: boolean) =>
      navItemsFor("hr_admin", { canRequest }).map((i) => i.href);
    expect(hrefs(true)).toEqual(expect.arrayContaining([...REQUESTER_HREFS]));
    const hidden = hrefs(false);
    for (const h of REQUESTER_HREFS) expect(hidden).not.toContain(h);
    expect(hidden).toEqual(
      expect.arrayContaining(["/dashboard", "/approvals", "/users", "/payroll"]),
    );
    // Default (callers that don't know) keeps today's behaviour.
    expect(navItemsFor("employee").map((i) => i.href)).toEqual(
      expect.arrayContaining([...REQUESTER_HREFS]),
    );
  });
});
