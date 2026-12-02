import { History } from "lucide-react";
import { EmptyState } from "@/components/leave/empty-state";
import { formatDateTime } from "@/lib/format";
import { formatSettingValue } from "@/lib/settings/format";
import { SETTING_DEFINITIONS, type SettingChange, type SettingKey } from "@/lib/settings/types";

const labelOf = (key: string) => SETTING_DEFINITIONS[key as SettingKey]?.label ?? key;

/** TASK-040 (AC2) — the settings history: who changed what, from → to, when (newest first). */
export function SettingHistory({
  changes,
  title = "Recent changes",
  className = "mt-10",
}: {
  changes: SettingChange[];
  /** "Recent changes" on /settings; "Settings changes" on /audit (TASK-040, D4). */
  title?: string;
  className?: string;
}) {
  const headingId = title.toLowerCase().replace(/\W+/g, "-");
  return (
    <section aria-labelledby={headingId} className={`flex flex-col gap-3 ${className}`}>
      <h2 id={headingId} className="text-lg font-semibold">
        {title}
      </h2>
      {changes.length === 0 ? (
        <EmptyState
          icon={History}
          title="No changes yet"
          description="Every change to a setting is recorded here, with who made it."
        />
      ) : (
        <ul aria-label="Recent setting changes" className="flex flex-col gap-2">
          {changes.map((c) => (
            <li key={c.id} className="rounded-lg border bg-card p-3 text-sm shadow-xs">
              <p className="font-medium">{labelOf(c.key)}</p>
              <p>
                {formatSettingValue(c.key, c.oldValue)} → {formatSettingValue(c.key, c.newValue)}
              </p>
              <p className="text-xs text-muted-foreground">
                {c.changedByName ?? "System"} · {formatDateTime(c.changedAt)}
              </p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
