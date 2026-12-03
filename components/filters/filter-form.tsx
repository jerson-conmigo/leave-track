import { Filter } from "lucide-react";
import Link from "next/link";
import { listHref } from "@/components/filters/list-pager";
import { Button } from "@/components/ui/button";

/**
 * TASK-050 — URL-driven list filters: a plain GET form (the URL is shareable) with native
 * controls. Signed-in pages still need JavaScript, because the app-wide `app/(app)/loading.tsx`
 * streams their content in. It carries no cursor field, so applying a filter always returns to the newest
 * page. The form is keyed on its values so client navigation ("Clear filters", Back) resets it.
 */
const CONTROL =
  "h-11 w-full min-w-0 rounded-md border border-input bg-background px-3 text-base shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 md:h-9 md:text-sm";

export function FilterForm({
  action,
  label,
  values,
  note,
  keep = {},
  children,
}: {
  action: string;
  /** Accessible name of the form. */
  label: string;
  /** The filters in effect. */
  values: object;
  note?: string;
  /** Parameters that survive Apply and Clear (the page sizes). */
  keep?: Record<string, string | undefined>;
  children: React.ReactNode;
}) {
  return (
    <form
      key={JSON.stringify([values, keep])}
      method="get"
      action={action}
      aria-label={label}
      className="flex flex-col gap-4 rounded-lg border bg-card p-4 shadow-xs"
    >
      {Object.entries(keep).map(([k, v]) =>
        v ? <input key={k} type="hidden" name={k} value={v} /> : null,
      )}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-[repeat(auto-fit,minmax(10rem,1fr))] lg:items-end">
        {children}
      </div>
      {note ? <p className="text-xs text-muted-foreground">{note}</p> : null}
      <div className="flex flex-wrap gap-2">
        <Button type="submit" className="min-h-11 flex-1 sm:flex-none md:min-h-9">
          <Filter aria-hidden />
          Apply filters
        </Button>
        <Button variant="outline" asChild className="min-h-11 flex-1 sm:flex-none md:min-h-9">
          <Link href={listHref(action, keep)}>Clear filters</Link>
        </Button>
      </div>
    </form>
  );
}

export function FilterSelect({
  id,
  name,
  label,
  value,
  allLabel,
  options,
}: {
  id: string;
  name: string;
  label: string;
  value: string | undefined;
  allLabel: string;
  options: readonly { value: string; label: string }[];
}) {
  // A value from the URL that isn't offered is still what the list is filtered by: say so rather
  // than showing "All" (and without naming anyone outside the list).
  const unknown = value && !options.some((o) => o.value === value);
  return (
    <div className="grid min-w-0 gap-1.5">
      <label htmlFor={id} className="text-sm font-medium">
        {label}
      </label>
      <select id={id} name={name} defaultValue={value ?? ""} className={CONTROL}>
        <option value="">{allLabel}</option>
        {unknown ? <option value={value}>Not in this list</option> : null}
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </div>
  );
}

export function FilterDate({
  id,
  name,
  label,
  value,
}: {
  id: string;
  name: string;
  label: string;
  value: string | undefined;
}) {
  return (
    <div className="grid min-w-0 gap-1.5">
      <label htmlFor={id} className="text-sm font-medium">
        {label}
      </label>
      <input id={id} name={name} type="date" defaultValue={value ?? ""} className={CONTROL} />
    </div>
  );
}
