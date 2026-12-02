import { z } from "zod";
import { SETTING_DEFINITIONS, SETTING_KEYS, type SettingKey } from "@/lib/settings/types";

export const SettingKeySchema = z.enum(SETTING_KEYS, { error: "Unknown setting." });

/** AC1 — the value for `key`, within its bounds (the database checks are the backstop). */
export function settingValueSchema(key: SettingKey) {
  const d = SETTING_DEFINITIONS[key];
  const range =
    d.kind === "toggle"
      ? "Send 0 (off) or 1 (on)."
      : `Enter ${d.integer ? "a whole number" : "a number"} from ${d.min} to ${d.max} ${d.unit}.`;
  return z.object({
    value: z
      .number({ error: range })
      .min(d.min, { error: range })
      .max(d.max, { error: range })
      .refine((v) => (d.integer ? Number.isInteger(v) : Math.round(v * 100) === v * 100), {
        error: range,
      }),
  });
}
