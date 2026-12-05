import { SoftForm, SoftSelect, SoftSubmit } from "@/components/filters/soft-form";
import { PAGE_SIZE_OPTIONS } from "@/lib/pagination/page";

/**
 * TASK-050 — "Records per page" under a list. A plain GET form: it carries the filters (and the
 * other list's position) in hidden fields and omits this list's cursor, so a new size starts at
 * the newest page. The choice lives only in the URL. A button submits it, so arrowing through the
 * options with a keyboard never reloads the page (WCAG 3.2.2).
 */
export function PageSize({
  action,
  label,
  id,
  name = "per",
  value,
  keep,
}: {
  /** The page (optionally with a #section) the form submits to. */
  action: string;
  /** Accessible name of the form, e.g. "Event log page size". */
  label: string;
  id: string;
  name?: "per" | "rper";
  value: number;
  keep: Record<string, string | undefined>;
}) {
  return (
    <SoftForm
      action={action}
      label={label}
      values={{ [name]: String(value) }}
      className="flex flex-wrap items-center justify-end gap-2"
    >
      {Object.entries(keep).map(([k, v]) =>
        v ? <input key={k} type="hidden" name={k} value={v} /> : null,
      )}
      <label htmlFor={id} className="text-sm font-medium">
        Records per page
      </label>
      <SoftSelect
        id={id}
        name={name}
        defaultValue={String(value)}
        className="h-11 rounded-md border border-input bg-background px-3 text-base shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 md:h-9 md:text-sm"
      >
        {PAGE_SIZE_OPTIONS.map((n) => (
          <option key={n} value={n}>
            {n}
          </option>
        ))}
      </SoftSelect>
      <SoftSubmit variant="outline" className="min-h-11 md:min-h-9">
        Show
      </SoftSubmit>
    </SoftForm>
  );
}
