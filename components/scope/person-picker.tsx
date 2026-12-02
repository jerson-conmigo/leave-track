import { Button } from "@/components/ui/button";

/**
 * "Whose leave?": narrow a view to one person in the viewer's scope, by name. A plain GET form
 * (works without JS); the server only honours people inside the viewer's scope (lib/scope). Shared
 * by Analytics and the Calendar. Shown when there is more than one person to choose from.
 */
export function PersonPicker({
  action,
  hidden,
  members,
  personId,
  id = "scope-person",
}: {
  /** The page the form submits to, e.g. "/analytics". */
  action: string;
  /** Fields to carry along (view, year, month, …). */
  hidden: Record<string, string>;
  members: { id: string; name: string }[];
  personId: string | null;
  id?: string;
}) {
  if (members.length < 2) return null;
  return (
    <form method="get" action={action} className="flex flex-col gap-2 sm:flex-row sm:items-end">
      {Object.entries(hidden).map(([name, value]) => (
        <input key={name} type="hidden" name={name} value={value} />
      ))}
      <div className="grid min-w-0 flex-1 gap-1.5 sm:max-w-sm">
        <label htmlFor={id} className="text-sm font-medium">
          Person
        </label>
        <select
          id={id}
          name="person"
          defaultValue={personId ?? ""}
          className="h-11 w-full min-w-0 rounded-md border border-input bg-background px-3 text-base shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 md:h-9 md:text-sm"
        >
          <option value="">Everyone in this view ({members.length})</option>
          {members.map((m) => (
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
