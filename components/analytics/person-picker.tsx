import { PersonPicker as ScopePersonPicker } from "@/components/scope/person-picker";
import type { AnalyticsView } from "@/lib/analytics/types";

/** TASK-048 — the shared person picker (components/scope), pointed at /analytics. */
export function PersonPicker({ view }: { view: AnalyticsView }) {
  return (
    <ScopePersonPicker
      action="/analytics"
      hidden={{ view: view.scope, year: String(view.year) }}
      members={view.members}
      personId={view.person?.id ?? null}
      id="analytics-person"
    />
  );
}
