import type { SortOf, TableRequest } from "@/lib/pagination/offset";
import { AppError } from "@/lib/api/errors";
import type { CookieIO } from "@/lib/auth/cookie-io";
import { type AuthProvider, NO_PROVIDER_SESSION } from "@/lib/auth/provider";
import type { Session } from "@/lib/auth/session";
import type { User } from "@/lib/data/types";
import { displayName } from "@/lib/data/names";
import type { IdentityChangeStore } from "@/lib/identity-changes/store";
import {
  EMAIL_CHANGE_TTL_DAYS,
  type IdentityChangeEventView,
  type IdentityChangeRequest,
  type IdentityChangeView,
} from "@/lib/identity-changes/types";
import {
  DecideIdentityChangeSchema,
  OverrideNameSchema,
  RequestIdentityChangeSchema,
} from "@/lib/identity-changes/validation";
import { logger } from "@/lib/logger";

/**
 * TASK-045 (US-20) — changing your sign-in email or your name, with HR approval.
 *  AC1 the email changes only once HR approved AND the new address is confirmed (provider link);
 *  AC2 HR sees open requests in a queue;
 *  AC3 a rejection changes nothing and notifies the person;
 *  AC4 a name change needs a reason and HR approval — or an HR override with a reason — and is
 *      never decided by the person themselves;
 *  AC7 every step is an event (append-only) and a notification.
 */
export type IdentityChangeDeps = {
  store: IdentityChangeStore;
  /** Demo sign-in (mock) has no email: email changes are refused there. */
  provider: Pick<AuthProvider, "name">;
  now?: () => Date;
};
export type EmailConfirmationDeps = IdentityChangeDeps & {
  provider: Pick<AuthProvider, "name" | "currentProviderUser" | "requestEmailChange">;
  io: CookieIO;
};
export type ConfirmLinkDeps = {
  store: IdentityChangeStore;
  provider: Pick<AuthProvider, "confirmEmailChange">;
  io: CookieIO;
  findUserByAuthUserId: (authUserId: string) => Promise<User | null>;
  now?: () => Date;
};

export const IDENTITY_EVENTS_LIMIT = 100;
export const NO_DECIDER_MESSAGE =
  "There's no other HR Admin to approve this change. Ask HR to add another HR Admin first.";
export const DEMO_EMAIL_MESSAGE = "Email changes aren't available with demo sign-in.";
const TTL_MS = EMAIL_CHANGE_TTL_DAYS * 24 * 60 * 60 * 1000;

type Actor = Pick<Session, "userId" | "role">;

const invalid = (issues: { message: string }[] | undefined, fallback: string) =>
  new AppError("VALIDATION_ERROR", issues?.[0]?.message ?? fallback);
function requireHr(session: Pick<Session, "role">) {
  if (session.role !== "hr_admin") {
    throw new AppError("FORBIDDEN", "Only HR Admins can do this.");
  }
}
const isStale = (r: IdentityChangeRequest, now: Date) =>
  r.kind === "email" &&
  r.status === "approved" &&
  r.decidedAt !== null &&
  now.getTime() - Date.parse(r.decidedAt) > TTL_MS;

/** D4: an approved email change not confirmed within 7 days expires (checked when read). */
async function expireStale<T extends IdentityChangeRequest>(
  store: IdentityChangeStore,
  rows: T[],
  now: Date,
): Promise<T[]> {
  const stale = rows.filter((r) => isStale(r, now));
  for (const r of stale) await store.expire(r.id);
  return stale.length === 0
    ? rows
    : rows.map((r) => (stale.includes(r) ? { ...r, status: "expired" as const } : r));
}

async function requireRequest(store: IdentityChangeStore, id: string) {
  const r = await store.get(id);
  if (!r) throw new AppError("NOT_FOUND", "That request doesn't exist.");
  return r;
}

/** Profile: your own requests, newest first. */
export async function listMyIdentityChanges(
  session: Pick<Session, "userId">,
  { store, now = () => new Date() }: IdentityChangeDeps,
): Promise<IdentityChangeView[]> {
  return expireStale(store, await store.listMine(session.userId), now());
}

/** AC2 — HR queue: pending requests, and approved email changes waiting for confirmation. */
export async function listIdentityQueue(
  session: Actor,
  { store, now = () => new Date() }: IdentityChangeDeps,
): Promise<IdentityChangeView[]> {
  requireHr(session);
  const rows = await expireStale(store, await store.listQueue(), now());
  return rows.filter((r) => r.status === "pending" || r.status === "approved");
}

export async function listIdentityEvents(
  session: Actor,
  { store }: IdentityChangeDeps,
): Promise<IdentityChangeEventView[]> {
  requireHr(session);
  return store.listEvents(IDENTITY_EVENTS_LIMIT);
}

/** TASK-073 (HR only): one numbered page of the history. */
export async function listIdentityEventsTable(
  session: Actor,
  request: TableRequest<SortOf<"identityEvents">>,
  { store }: IdentityChangeDeps,
) {
  requireHr(session);
  return store.listEventsTable(request);
}

/** A person asks to change their email or their name (a name needs a reason). */
export async function requestIdentityChange(
  session: Pick<Session, "userId" | "email">,
  current: Pick<User, "firstName" | "lastName" | "name">,
  rawInput: unknown,
  { store, provider }: IdentityChangeDeps,
): Promise<IdentityChangeRequest> {
  const parsed = RequestIdentityChangeSchema.safeParse(rawInput);
  if (!parsed.success) throw invalid(parsed.error.issues, "Check the details.");
  const input = parsed.data;
  // Never your own: with no other active HR Admin, nobody could ever decide it.
  if (!(await store.hasOtherHrAdmin(session.userId))) {
    throw new AppError("CONFLICT", NO_DECIDER_MESSAGE);
  }
  if (input.kind === "email") {
    if (provider.name === "mock") throw new AppError("VALIDATION_ERROR", DEMO_EMAIL_MESSAGE);
    if (input.newEmail === session.email.toLowerCase()) {
      throw new AppError("VALIDATION_ERROR", "That's already your email address.");
    }
    if (await store.emailInUse(input.newEmail, session.userId)) {
      throw new AppError("CONFLICT", "A user with this email already exists.");
    }
  } else if (displayName(input.firstName, input.lastName) === current.name) {
    throw new AppError("VALIDATION_ERROR", "That's already your name.");
  }
  const created = await store.create({
    userId: session.userId,
    kind: input.kind,
    newEmail: input.kind === "email" ? input.newEmail : null,
    newFirstName: input.kind === "name" ? input.firstName : null,
    newLastName: input.kind === "name" ? input.lastName : null,
    reason: input.kind === "name" ? input.reason : null,
  });
  logger.info({ userId: session.userId, kind: input.kind }, "identity change requested");
  return created;
}

/** The person withdraws their own open request (pending, or approved but not confirmed). */
export async function cancelIdentityChange(
  session: Pick<Session, "userId">,
  id: string,
  { store }: IdentityChangeDeps,
): Promise<void> {
  const r = await requireRequest(store, id);
  if (r.userId !== session.userId) throw new AppError("NOT_FOUND", "That request doesn't exist.");
  if (r.status !== "pending" && r.status !== "approved") {
    throw new AppError("CONFLICT", "This request has already been decided or closed.");
  }
  await store.cancel({ id, actorId: session.userId });
}

/** HR decides (never their own). Name → applied now; email → the person confirms next. */
export async function decideIdentityChange(
  session: Actor,
  id: string,
  rawInput: unknown,
  { store }: IdentityChangeDeps,
): Promise<IdentityChangeRequest | null> {
  requireHr(session);
  const parsed = DecideIdentityChangeSchema.safeParse(rawInput);
  if (!parsed.success) throw invalid(parsed.error.issues, "Check the decision.");
  const r = await requireRequest(store, id);
  if (r.userId === session.userId) {
    throw new AppError(
      "FORBIDDEN",
      "You can't decide your own request. Another HR Admin has to decide it.",
    );
  }
  if (r.status !== "pending") {
    throw new AppError("CONFLICT", "This request has already been decided or closed.");
  }
  if (parsed.data.decision === "reject") {
    await store.reject({ id, actorId: session.userId, reason: parsed.data.reason });
    logger.info({ requestId: id, actorId: session.userId }, "identity change rejected");
    return null;
  }
  if (r.kind === "email" && (await store.emailInUse(r.newEmail!, r.userId))) {
    throw new AppError("CONFLICT", "A user with this email already exists.");
  }
  const decided = await store.approve({ id, actorId: session.userId });
  logger.info({ requestId: id, actorId: session.userId }, "identity change approved");
  return decided;
}

/**
 * After approval, the person asks the provider to email the confirmation link(s) — from their
 * own session (no service-role key, ADR-E004). The link goes to the NEW address only
 * (double_confirm_changes = false — decision 2026-12-01).
 */
export async function sendEmailConfirmation(
  session: Pick<Session, "userId">,
  id: string,
  { store, provider, io, now = () => new Date() }: EmailConfirmationDeps,
): Promise<void> {
  if (provider.name === "mock") throw new AppError("VALIDATION_ERROR", DEMO_EMAIL_MESSAGE);
  const r = await requireRequest(store, id);
  if (r.userId !== session.userId || r.kind !== "email") {
    throw new AppError("NOT_FOUND", "That request doesn't exist.");
  }
  if (isStale(r, now())) {
    await store.expire(r.id);
    throw new AppError(
      "CONFLICT",
      `This approval expired after ${EMAIL_CHANGE_TTL_DAYS} days. Request the change again.`,
    );
  }
  if (r.status !== "approved") {
    throw new AppError("CONFLICT", "HR has to approve this change first.");
  }
  const authUserId = await provider.currentProviderUser(io);
  if (typeof authUserId !== "string" || authUserId === NO_PROVIDER_SESSION) {
    throw new AppError("UNAUTHENTICATED", "Your session has ended. Sign in again.");
  }
  const sent = await provider.requestEmailChange(io, {
    newEmail: r.newEmail!,
    expectAuthUserId: authUserId,
  });
  if (!sent.ok) {
    throw new AppError(
      "CONFLICT",
      "We couldn't send the confirmation link. Wait a minute and try again.",
    );
  }
  await store.markConfirmationSent({ id, actorId: session.userId });
}

/**
 * /auth/confirm?type=email_change — the provider verified a link. Only the identity the provider
 * confirmed counts (matched by auth_user_id; nothing from the query string is trusted).
 *  confirmed     — the provider now has the new address and it matches the approved request;
 *  pending-other — valid link, but the provider still has the old address (only if a project
 *                 runs with double confirmation on — not the configured setting);
 *  invalid       — bad or used link, unknown identity, or no approved request for that address.
 */
export async function confirmEmailChangeLink(
  tokenHash: string,
  { store, provider, io, findUserByAuthUserId, now = () => new Date() }: ConfirmLinkDeps,
): Promise<"confirmed" | "pending-other" | "invalid"> {
  const result = await provider.confirmEmailChange(io, tokenHash);
  if (!result.ok) return "invalid";
  const user = await findUserByAuthUserId(result.authUserId);
  if (!user || !user.isActive) return "invalid";
  if (result.email.toLowerCase() === user.email.toLowerCase()) {
    // The provider still has the old address: the other link is still to be opened.
    const open = await expireStale(store, await store.listMine(user.id), now());
    return open.some((r) => r.kind === "email" && r.status === "approved")
      ? "pending-other"
      : "invalid";
  }
  await expireStale(store, await store.listMine(user.id), now());
  const done = await store.confirmEmail({ userId: user.id, email: result.email });
  if (done) logger.info({ userId: user.id }, "email change confirmed");
  else logger.warn({ userId: user.id }, "email change link without an approved request");
  return done ? "confirmed" : "invalid";
}

/**
 * Sign-in reconcile: the provider accepted `email` for this person but users.email differs — the
 * confirmation's sync didn't happen. If it matches their approved request, apply it now. Never
 * fails the sign-in.
 */
export async function reconcileSignInEmail(
  user: Pick<User, "id" | "email">,
  email: string,
  store: IdentityChangeStore,
): Promise<void> {
  if (email.trim().toLowerCase() === user.email.toLowerCase()) return;
  try {
    if (await store.confirmEmail({ userId: user.id, email: email.trim().toLowerCase() })) {
      logger.info({ userId: user.id }, "email change reconciled at sign-in");
    }
  } catch (err) {
    logger.error({ userId: user.id, err }, "email change reconcile failed");
  }
}

/** AC4 — HR changes someone else's name directly, with a reason (audited, notified). */
export async function overrideName(
  session: Actor,
  userId: string,
  rawInput: unknown,
  { store }: IdentityChangeDeps,
  target: Pick<User, "id" | "name" | "isActive"> | null,
): Promise<void> {
  requireHr(session);
  if (!target) throw new AppError("NOT_FOUND", "That user doesn't exist.");
  if (userId === session.userId) {
    throw new AppError(
      "FORBIDDEN",
      "You can't change your own name directly. Request it on your profile — another HR Admin decides it.",
    );
  }
  const parsed = OverrideNameSchema.safeParse(rawInput);
  if (!parsed.success) throw invalid(parsed.error.issues, "Check the name.");
  const { firstName, lastName, reason } = parsed.data;
  if (displayName(firstName, lastName) === target.name) {
    throw new AppError("VALIDATION_ERROR", "That's already their name.");
  }
  await store.overrideName({ userId, firstName, lastName, reason, actorId: session.userId });
  logger.info({ userId, actorId: session.userId }, "name changed by HR");
}
