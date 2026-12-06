import { describe, expect, it } from "vitest";
import { formatSettingValue } from "@/lib/settings/format";
import { SETTING_DEFINITIONS } from "@/lib/settings/types";

describe("formatSettingValue (TASK-063)", () => {
  it("a switch reads On / Off, in words", () => {
    expect(formatSettingValue("two_step_available", 1)).toBe("On");
    expect(formatSettingValue("two_step_available", 0)).toBe("Off");
    expect(formatSettingValue("two_step_available", "1")).toBe("On"); // jsonb numbers may arrive as text
  });

  it("numbers stay numbers; nothing is 'not set'", () => {
    expect(formatSettingValue("max_request_days", 45)).toBe("45");
    expect(formatSettingValue("cto_hours_per_day", 7.5)).toBe("7.5");
    expect(formatSettingValue("max_request_days", null)).toBe("not set");
    expect(formatSettingValue("cto_hours_per_day", undefined)).toBe("not set");
    expect(formatSettingValue("two_step_available", null)).toBe("Off"); // never set = its default
  });

  it("only the two-step setting is a switch; it is 0..1 and says it applies to new set-ups only", () => {
    const toggles = Object.values(SETTING_DEFINITIONS).filter((d) => d.kind === "toggle");
    expect(toggles.map((d) => d.key)).toEqual(["two_step_available"]);
    expect(toggles[0]).toMatchObject({ min: 0, max: 1, integer: true });
    expect(toggles[0]!.appliesTo).toMatch(/^New set-ups only/);
  });
});
