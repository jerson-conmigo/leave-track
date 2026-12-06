import { Filter } from "lucide-react";
import { listHref } from "@/components/filters/list-pager";
import {
  SoftClear,
  SoftForm,
  SoftInput,
  SoftSelect,
  SoftSubmit,
} from "@/components/filters/soft-form";
import { Button } from "@/components/ui/button";

/**
 * TASK-050 — URL-driven list filters: a GET form (the URL is shareable) with native controls. It
 * carries no cursor field, so applying a filter always returns to the newest page.
 * TASK-070: it updates the page without a reload (SoftForm).
 */
const CONTROL =
  "h-11 w-full min-w-0 rounded-md border border-input bg-background px-3 text-base shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 md:h-9 md:text-sm";

export function FilterForm({
  action,
  label,
  fields,
  note,
  keep = {},
  children,
}: {
  action: string;
  /** Accessible name of the form. */
  label: string;
  /** The value of every field as the URL has it ("" = not set). */
  fields: Record<string, string>;
  note?: string;
  /** Parameters that survive Apply and Clear (the page sizes). */
  keep?: Record<string, string | undefined>;
  children: React.ReactNode;
}) {
  const kept = Object.entries(keep).filter((e): e is [string, string] => Boolean(e[1]));
  return (
    <SoftForm
      action={action}
      label={label}
      values={fields}
      className="flex flex-col gap-4 rounded-lg border bg-card p-4 shadow-xs"
    >
      {kept.map(([k, v]) => (
        <input key={k} type="hidden" name={k} value={v} />
      ))}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-[repeat(auto-fit,minmax(10rem,1fr))] lg:items-end">
        {children}
      </div>
      {note ? <p className="text-xs text-muted-foreground">{note}</p> : null}
      <div className="flex flex-wrap items-center gap-2">
        <SoftSubmit
          icon={<Filter aria-hidden />}
          className="min-h-11 flex-1 sm:flex-none md:min-h-9"
        >
          Apply filters
        </SoftSubmit>
        <Button variant="outline" asChild className="min-h-11 flex-1 sm:flex-none md:min-h-9">
          <SoftClear href={listHref(action, keep)} fields={Object.keys(fields)}>
            Clear filters
          </SoftClear>
        </Button>
      </div>
    </SoftForm>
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
      <SoftSelect id={id} name={name} defaultValue={value ?? ""} className={CONTROL}>
        <option value="">{allLabel}</option>
        {unknown ? <option value={value}>Not in this list</option> : null}
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </SoftSelect>
    </div>
  );
}

export function FilterText({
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
      <SoftInput
        id={id}
        name={name}
        type="search"
        maxLength={100}
        autoComplete="off"
        defaultValue={value ?? ""}
        className={CONTROL}
      />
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
      <SoftInput id={id} name={name} type="date" defaultValue={value ?? ""} className={CONTROL} />
    </div>
  );
}
