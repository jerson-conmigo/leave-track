import { atomically, mockDb } from "@/lib/data/mock/store";
import type { SettingsStore } from "@/lib/settings/store";
import { SETTING_DEFINITIONS, SETTING_KEYS, type SettingKey } from "@/lib/settings/types";

const dbError = (code: string, constraint: string) =>
  Object.assign(new Error(`${constraint} violated`), { code, constraint });

/** SettingsStore over the in-memory mock DB — mirrors the range checks and the audit trigger. */
export const memorySettingsStore: SettingsStore = {
  async getStored() {
    const out: Partial<Record<SettingKey, number>> = {};
    for (const s of mockDb.appSettings) {
      if ((SETTING_KEYS as readonly string[]).includes(s.key)) out[s.key as SettingKey] = s.value;
    }
    return out;
  },

  async set({ key, value, actorId }) {
    const d = SETTING_DEFINITIONS[key];
    if (value < d.min || value > d.max || (d.integer && !Number.isInteger(value))) {
      throw dbError("23514", `app_settings_${key}_range`);
    }
    const now = new Date().toISOString();
    atomically(() => {
      const row = mockDb.appSettings.find((s) => s.key === key);
      const old = row ? row.value : null;
      if (row) Object.assign(row, { value, updatedBy: actorId, updatedAt: now });
      else mockDb.appSettings.push({ key, value, updatedBy: actorId, updatedAt: now });
      if (old !== value) {
        mockDb.appSettingChanges.push({
          id: crypto.randomUUID(),
          key,
          oldValue: old,
          newValue: value,
          changedBy: actorId,
          changedAt: now,
        });
      }
    });
  },

  async listChanges(limit) {
    // Newest first by insertion order (timestamps can tie) — mirrors `order by seq desc`.
    return [...mockDb.appSettingChanges]
      .reverse()
      .slice(0, limit)
      .map((c) => ({
        ...c,
        changedByName: c.changedBy
          ? (mockDb.users.find((u) => u.id === c.changedBy)?.name ?? null)
          : null,
      }));
  },
};
