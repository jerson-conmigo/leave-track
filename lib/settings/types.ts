/**
 * TASK-040 (US-18, ADR-LeaveTrack-E011) — HR-editable operational settings. Each applies to NEW
 * things only: proposals store their own deadline, sessions carry their idle timeout from
 * sign-in, requests are checked against the maximum when created. Wording: docs/ui-glossary.md.
 */
export const SETTING_KEYS = [
  "resolution_response_days",
  "session_idle_timeout_minutes",
  "max_request_days",
  "cto_hours_per_day",
  "two_step_available", // TASK-063: HR's master switch for optional two-step verification
] as const;
export type SettingKey = (typeof SETTING_KEYS)[number];

export type SettingDefinition = {
  key: SettingKey;
  /** `toggle` = an on/off switch stored as 0 / 1 (TASK-063); `number` = a bounded number. */
  kind: "number" | "toggle";
  label: string;
  /** Plain-language meaning (glossary style). */
  help: string;
  /** What the change affects — always "new …" (US-18). */
  appliesTo: string;
  unit: string;
  min: number;
  max: number;
  /** Whole numbers only (else up to 2 decimals). */
  integer: boolean;
};

export const SETTING_DEFINITIONS: Record<SettingKey, SettingDefinition> = {
  resolution_response_days: {
    key: "resolution_response_days",
    kind: "number",
    label: "Days to respond to a proposal",
    help: "How long an employee has to accept or decline HR's proposal for a balance below zero.",
    appliesTo: "New proposals only — open proposals keep their deadline.",
    unit: "days",
    min: 1,
    max: 14,
    integer: true,
  },
  session_idle_timeout_minutes: {
    key: "session_idle_timeout_minutes",
    kind: "number",
    label: "Sign out after inactivity",
    help: "Minutes without activity before someone is signed out. Sessions always end 8 hours after sign-in.",
    appliesTo: "New sign-ins only — people already signed in keep their current limit.",
    unit: "minutes",
    min: 5,
    max: 480,
    integer: true,
  },
  max_request_days: {
    key: "max_request_days",
    kind: "number",
    label: "Longest leave request",
    help: "The most calendar days one leave request can cover, weekends and holidays included.",
    appliesTo: "New requests only — existing requests stay as they are.",
    unit: "calendar days",
    min: 1,
    max: 365,
    integer: true,
  },
  cto_hours_per_day: {
    key: "cto_hours_per_day",
    kind: "number",
    label: "Hours of work per CTO day",
    help: "Approved weekend & holiday work hours ÷ this = CTO (time off in lieu) days. CTO approvals are refused until HR sets it.",
    appliesTo: "Work requests approved from now on — CTO already credited doesn't change.",
    unit: "hours",
    min: 1,
    max: 24,
    integer: false,
  },
  two_step_available: {
    key: "two_step_available",
    kind: "toggle",
    label: "Allow two-step verification",
    help: "When on, Employees and Managers can add an authenticator app to their own account on Profile, and turn it off again. HR Admins always use one, whatever this says.",
    appliesTo:
      "New set-ups only — people who already have an authenticator app keep it (and can turn it off themselves).",
    unit: "on or off",
    min: 0,
    max: 1,
    integer: true,
  },
};

/** Effective values: the stored value, or the default (null = no default: must be set). */
export type SettingValues = Record<SettingKey, number | null>;

export type SettingChange = {
  id: string;
  key: string;
  oldValue: unknown;
  newValue: unknown;
  changedBy: string | null;
  /** null = the system (migration / seed). */
  changedByName: string | null;
  changedAt: string;
};
