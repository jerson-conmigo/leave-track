import { createHmac } from "node:crypto";
import { AppError } from "@/lib/api/errors";
import type { RateLimitStore } from "@/lib/rate-limit/store";

/**
 * Per-person limits on submitting and deciding leave requests (TASK-041, backlog B17; sign-in is
 * throttled separately — lib/auth/sign-in-throttle.ts). One service call is one hit, whatever its
 * outcome, so a script that sends invalid requests is slowed as well. Counted per signed-in
 * person in the shared store: Postgres when deployed, so the limits hold across instances.
 *
 * Keys are HMACs (no raw user id stored); a store failure fails CLOSED — the call is refused
 * rather than let through unlimited.
 */
export type ActionKind = "submit" | "decide";

export const ACTION_LIMITS: Record<ActionKind, { max: number; windowSeconds: number }> = {
  submit: { max: 10, windowSeconds: 10 * 60 },
  decide: { max: 60, windowSeconds: 10 * 60 },
};

export const RATE_LIMITED_MESSAGE =
  "You're doing that too often. Wait a few minutes and try again.";

/** Records one attempt by `userId`; throws `RATE_LIMITED` (429) when over the limit. */
export type ActionLimiter = (kind: ActionKind, userId: string) => Promise<void>;

/** HMAC-SHA256 under a subkey derived from the session secret (same scheme as sign-in). */
function actionKey(secret: string, kind: ActionKind, userId: string): string {
  const subkey = createHmac("sha256", secret).update("leavetrack:rate-limit:v1").digest();
  return `${kind}:user:${createHmac("sha256", subkey).update(userId).digest("hex")}`;
}

export function createActionLimiter(
  store: RateLimitStore,
  secret: string,
  clock: () => Date = () => new Date(),
): ActionLimiter {
  return async (kind, userId) => {
    const { max, windowSeconds } = ACTION_LIMITS[kind];
    let hits: number;
    try {
      hits = await store.hit(actionKey(secret, kind, userId), windowSeconds, clock());
    } catch {
      throw new AppError("INTERNAL_ERROR", "Something went wrong. Please try again.");
    }
    if (hits > max) throw new AppError("RATE_LIMITED", RATE_LIMITED_MESSAGE);
  };
}
