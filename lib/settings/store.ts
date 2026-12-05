import type { SortOf, TablePage, TableRequest } from "@/lib/pagination/offset";
import type { SettingChange, SettingKey } from "@/lib/settings/types";

/**
 * Persistence port for HR settings (TASK-040). Every write is audited: by the database trigger
 * (app_settings_audit → app_setting_changes) in Postgres; mirrored by the memory store.
 */
export interface SettingsStore {
  /** Stored values only; a key that was never set is absent. */
  getStored(): Promise<Partial<Record<SettingKey, number>>>;
  /** Upsert with the HR Admin as updated_by. Out-of-range values are refused (same names). */
  set(input: { key: SettingKey; value: number; actorId: string }): Promise<void>;
  /** TASK-073: one numbered page of the history. */
  listChangesTable(
    request: TableRequest<SortOf<"settingChanges">>,
  ): Promise<TablePage<SettingChange>>;
  /** Newest first, at most `limit`. */
  listChanges(limit: number): Promise<SettingChange[]>;
}
