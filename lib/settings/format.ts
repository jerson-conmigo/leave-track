import { SETTING_DEFINITIONS, type SettingKey } from "@/lib/settings/types";

/** TASK-063 — a setting's value in words: "On" / "Off" for a switch, the number otherwise. */
export function formatSettingValue(key: string, value: unknown): string {
  const d = SETTING_DEFINITIONS[key as SettingKey];
  // A switch that was never set is off (its default) — say so rather than "not set".
  if (d?.kind === "toggle") return Number(value) === 1 ? "On" : "Off";
  if (value === null || value === undefined) return "not set";
  return String(value);
}
