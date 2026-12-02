import { Button } from "@/components/ui/button";
import type { AnalyticsView } from "@/lib/analytics/types";

/**
 * TASK-048 — "whose leave?": narrow both charts to one person in this view, by name. A plain GET
 * form (works without JS); the server only honours people inside the viewer's scope. Shown to
 * managers and HR Admins when there is more than one person to choose from.
 */
export function PersonPicker({ view }: { view: AnalyticsView }) {
  if (view.members.length < 2) return null;
  return (
    <form method="get" action="/analytics" className="flex flex-col gap-2 sm:flex-row sm:items-end">
      <input type="hidden" name="view" value={view.scope} />
      <input type="hidden" name="year" value={view.year} />
      <div className="grid min-w-0 flex-1 gap-1.5 sm:max-w-sm">
        <label htmlFor="analytics-person" className="text-sm font-medium">
          Person
        </label>
        <select
          id="analytics-person"
          name="person"
          defaultValue={view.person?.id ?? ""}
          className="h-11 w-full min-w-0 rounded-md border border-input bg-background px-3 text-base shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 md:h-9 md:text-sm"
        >
          <option value="">Everyone in this view ({view.members.length})</option>
          {view.members.map((m) => (
            <option key={m.id} value={m.id}>
              {m.name}
            </option>
          ))}
        </select>
      </div>
      <Button type="submit" variant="outline" className="min-h-11 md:min-h-9">
        Show
      </Button>
    </form>
  );
}
