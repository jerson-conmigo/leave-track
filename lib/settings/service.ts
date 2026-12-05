import { AppError } from "@/lib/api/errors";
import { sessionPolicy } from "@/lib/auth/session-policy";
import type { Session } from "@/lib/auth/session";
import { logger } from "@/lib/logger";
import type { SortOf, TableRequest } from "@/lib/pagination/offset";
import type { SettingsStore } from "@/lib/settings/store";
import {
  SETTING_DEFINITIONS,
  SETTING_KEYS,
  type SettingChange,
  type SettingKey,
  type SettingValues,
} from "@/lib/settings/types";
import { settingValueSchema, SettingKeySchema } from "@/lib/settings/validation";
import { MAX_REQUEST_DAYS } from "@/lib/validation/leave-request";

export type SettingsDeps = { store: SettingsStore };

/** How many history rows the settings page and /audit show. */
export const SETTING_CHANGES_LIMIT = 50;

/**
 * The value each setting falls back to when HR never set it — today's behaviour, so deploying
 * TASK-040 changes nothing. CTO has no default: it must be confirmed by HR (D-1).
 */
export function settingDefaults(): SettingValues {
  return {
    resolution_response_days: 3,
    session_idle_timeout_minutes: Math.round(sessionPolicy().idleSeconds / 60),
    max_request_days: MAX_REQUEST_DAYS,
    cto_hours_per_day: null,
    two_step_available: 0, // TASK-063: off until HR allows it
  };
}

/** Effective values (stored, else default) — for readers: sign-in, submit, the leave form. */
export async function readSettings({ store }: SettingsDeps): Promise<SettingValues> {
  const stored = await store.getStored();
  const defaults = settingDefaults();
  return Object.fromEntries(
    SETTING_KEYS.map((k) => [k, stored[k] ?? defaults[k]]),
  ) as SettingValues;
}

function requireHr(session: Pick<Session, "role">) {
  if (session.role !== "hr_admin") {
    throw new AppError("FORBIDDEN", "Only HR Admins can change settings.");
  }
}

/** The settings page / GET /api/settings (HR only): values, which were set, and history. */
export async function getHrSettings(
  session: Pick<Session, "role">,
  deps: SettingsDeps,
): Promise<{
  values: SettingValues;
  isSet: Record<SettingKey, boolean>;
  changes: SettingChange[];
}> {
  requireHr(session);
  const stored = await deps.store.getStored();
  const values = await readSettings(deps);
  const isSet = Object.fromEntries(SETTING_KEYS.map((k) => [k, stored[k] !== undefined])) as Record<
    SettingKey,
    boolean
  >;
  return { values, isSet, changes: await deps.store.listChanges(SETTING_CHANGES_LIMIT) };
}

/** TASK-073 (HR only): one numbered page of the settings history. */
export async function listSettingChanges(
  session: Pick<Session, "role">,
  request: TableRequest<SortOf<"settingChanges">>,
  { store }: SettingsDeps,
) {
  requireHr(session);
  return store.listChangesTable(request);
}

/**
 * TASK-040 — an HR Admin changes one setting (AC1: validated here, the database checks are the
 * backstop; AC2: the change is audited by the database / mirror). It applies to new proposals,
 * sessions and requests only (see SETTING_DEFINITIONS[key].appliesTo).
 */
export async function updateSetting(
  session: Pick<Session, "userId" | "role">,
  rawKey: unknown,
  rawBody: unknown,
  { store }: SettingsDeps,
): Promise<{ key: SettingKey; value: number }> {
  requireHr(session);
  const key = SettingKeySchema.safeParse(rawKey);
  if (!key.success) throw new AppError("NOT_FOUND", "That setting doesn't exist.");
  const body = settingValueSchema(key.data).safeParse(rawBody);
  if (!body.success) {
    throw new AppError("VALIDATION_ERROR", body.error.issues[0]?.message ?? "Invalid value.");
  }
  await store.set({ key: key.data, value: body.data.value, actorId: session.userId });
  logger.info(
    { event: "setting.changed", key: key.data, value: body.data.value, by: session.userId },
    `setting changed: ${SETTING_DEFINITIONS[key.data].label}`,
  );
  return { key: key.data, value: body.data.value };
}
