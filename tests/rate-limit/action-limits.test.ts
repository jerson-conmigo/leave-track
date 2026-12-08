import type { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { AppError } from "@/lib/api/errors";
import { decideLeaveRequest } from "@/lib/leave-requests/decide";
import { submitLeaveRequest } from "@/lib/leave-requests/submit";
import { ACTION_LIMITS, createActionLimiter } from "@/lib/rate-limit/action-limits";
import { createMemoryRateLimitStore } from "@/lib/rate-limit/memory-store";
import { createPostgresRateLimitStore } from "@/lib/rate-limit/postgres-store";
import type { RateLimitStore } from "@/lib/rate-limit/store";
import { migratedDb, pgliteClient } from "../db/helpers";

/**
 * TASK-041 AC2 — per-person limits on submit and decisions. Each test builds its own store
 * (nothing shared, so order doesn't matter).
 */
const SECRET = "s".repeat(64);
const T = new Date("2027-01-10T09:00:30Z");
const plus = (seconds: number) => new Date(T.getTime() + seconds * 1000);
const ANA = "00000000-0000-4000-8000-000000000101";
const BEN = "00000000-0000-4000-8000-000000000102";

async function code(promise: Promise<unknown>): Promise<string | null> {
  try {
    await promise;
    return null;
  } catch (e) {
    return e instanceof AppError ? `${e.code}:${e.status}` : "other";
  }
}

describe("createActionLimiter", () => {
  it("allows up to the limit, then refuses with 429 RATE_LIMITED", async () => {
    const limit = createActionLimiter(createMemoryRateLimitStore(), SECRET, () => T);
    for (let i = 0; i < ACTION_LIMITS.submit.max; i++) {
      expect(await code(limit("submit", ANA))).toBeNull();
    }
    expect(await code(limit("submit", ANA))).toBe("RATE_LIMITED:429");
    expect(await code(limit("submit", ANA))).toBe("RATE_LIMITED:429");
  });

  it("counts each person and each kind separately", async () => {
    const limit = createActionLimiter(createMemoryRateLimitStore(), SECRET, () => T);
    for (let i = 0; i <= ACTION_LIMITS.submit.max; i++) await code(limit("submit", ANA));
    expect(await code(limit("submit", ANA))).toBe("RATE_LIMITED:429");
    expect(await code(limit("submit", BEN))).toBeNull();
    expect(await code(limit("decide", ANA))).toBeNull();
  });

  it("the window slides: the limit lifts once the old hits fall out of it", async () => {
    let now = T;
    const limit = createActionLimiter(createMemoryRateLimitStore(), SECRET, () => now);
    for (let i = 0; i <= ACTION_LIMITS.submit.max; i++) await code(limit("submit", ANA));
    expect(await code(limit("submit", ANA))).toBe("RATE_LIMITED:429");
    now = plus(ACTION_LIMITS.submit.windowSeconds + 120);
    expect(await code(limit("submit", ANA))).toBeNull();
  });

  it("stores an HMAC, never the raw user id", async () => {
    const keys: string[] = [];
    const store: RateLimitStore = {
      async hit(key) {
        keys.push(key);
        return 1;
      },
      count: async () => 0,
      reset: async () => {},
    };
    await createActionLimiter(store, SECRET, () => T)("decide", ANA);
    expect(keys).toHaveLength(1);
    expect(keys[0]).toMatch(/^decide:user:[0-9a-f]{64}$/);
    expect(keys[0]).not.toContain(ANA);
  });

  it("fails closed when the store errors (no unlimited pass, no internals leaked)", async () => {
    const broken: RateLimitStore = {
      hit: async () => {
        throw new Error("connection refused 10.0.0.5");
      },
      count: async () => 0,
      reset: async () => {},
    };
    const err = await createActionLimiter(broken, SECRET, () => T)("submit", ANA).catch((e) => e);
    expect(err).toBeInstanceOf(AppError);
    expect(err.code).toBe("INTERNAL_ERROR");
    expect(err.message).not.toContain("10.0.0.5");
  });
});

describe("the services call the limiter before doing any work", () => {
  const refuse = () => vi.fn().mockRejectedValue(new AppError("RATE_LIMITED", "slow down"));

  it("submit: refused → the store is never touched", async () => {
    const store = new Proxy({}, { get: () => vi.fn() }) as never;
    const limiter = refuse();
    const notifier = { leaveRequestSubmitted: vi.fn(), leaveRequestDecided: vi.fn() };
    const result = await code(
      submitLeaveRequest({ userId: ANA }, {}, { store, notifier, limiter }),
    );
    expect(result).toBe("RATE_LIMITED:429");
    expect(limiter).toHaveBeenCalledWith("submit", ANA);
    expect(notifier.leaveRequestSubmitted).not.toHaveBeenCalled();
  });

  it("decide: refused → no decision is written", async () => {
    const decideWithAudit = vi.fn();
    const limiter = refuse();
    const notifier = { leaveRequestSubmitted: vi.fn(), leaveRequestDecided: vi.fn() };
    const result = await code(
      decideLeaveRequest(
        { userId: BEN, role: "manager" },
        "00000000-0000-4000-8000-0000000009a1",
        { decision: "approve" },
        { store: { decideWithAudit } as never, notifier, limiter },
      ),
    );
    expect(result).toBe("RATE_LIMITED:429");
    expect(limiter).toHaveBeenCalledWith("decide", BEN);
    expect(decideWithAudit).not.toHaveBeenCalled();
  });
});

/** AC3 — the limits live in Postgres, so two server instances share one count. */
describe("across server instances (real migration, Postgres store)", () => {
  let db: PGlite;
  beforeAll(async () => {
    db = await migratedDb();
  });
  afterAll(() => db.close());

  it("hits through two separate limiters (two instances) add up to one limit", async () => {
    const client = pgliteClient(db);
    // Two instances: each builds its own store and limiter over the same database.
    const a = createActionLimiter(createPostgresRateLimitStore(client), SECRET, () => T);
    const b = createActionLimiter(createPostgresRateLimitStore(client), SECRET, () => T);
    const max = ACTION_LIMITS.submit.max;
    for (let i = 0; i < max; i++) expect(await code((i % 2 ? a : b)("submit", ANA))).toBeNull();
    expect(await code(a("submit", ANA))).toBe("RATE_LIMITED:429");
    expect(await code(b("submit", ANA))).toBe("RATE_LIMITED:429");
    expect(await code(b("submit", BEN))).toBeNull(); // another person is not affected
  });
});
