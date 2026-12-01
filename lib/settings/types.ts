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
] as const;
export type SettingKey = (typeof SETTING_KEYS)[number];

export type SettingDefinition = {
  key: SettingKey;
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
    label: "Hours of work per CTO day",
    help: "Approved weekend & holiday work hours ÷ this = CTO (time off in lieu) days. CTO approvals are refused until HR sets it.",
    appliesTo: "Work requests approved from now on — CTO already credited doesn't change.",
    unit: "hours",
    min: 1,
    max: 24,
    integer: false,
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
