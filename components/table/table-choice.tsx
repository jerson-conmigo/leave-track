"use client";

import { Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useOptimistic, useTransition } from "react";
import { tableHref, type TableNav } from "@/components/table/table-nav";
import { ReadyFieldset } from "@/components/ui/ready-fieldset";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PAGE_SIZE_OPTIONS } from "@/lib/pagination/page";

/**
 * TASK-072 — a choice that applies at once, without a Show button. Like the person picker
 * (TASK-070) it acts only on a COMMITTED choice, so arrowing never navigates (WCAG 3.2.2).
 */
function Choice({
  id,
  label,
  list,
  value,
  options,
  href,
}: {
  id: string;
  label: string;
  /** Tells two lists' controls apart for screen readers. */
  list: string;
  value: string;
  options: readonly { value: string; label: string }[];
  href: (value: string) => string;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [shown, setShown] = useOptimistic(value);
  return (
    <ReadyFieldset>
      <div className="flex flex-wrap items-center gap-2">
        <label htmlFor={id} className="text-sm font-medium">
          {label}
          <span className="sr-only">, {list}</span>
        </label>
        <Select
          value={shown}
          onValueChange={(next) =>
            startTransition(() => {
              setShown(next);
              router.push(href(next), { scroll: false });
            })
          }
        >
          <SelectTrigger id={id} className="min-h-11 md:min-h-9">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {options.map((o) => (
              <SelectItem key={o.value} value={o.value} className="min-h-11 md:min-h-8">
                {o.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {pending ? <Loader2 aria-hidden className="size-4 animate-spin" /> : null}
        <span role="status" className="sr-only">
          {pending ? "Updating results…" : ""}
        </span>
      </div>
    </ReadyFieldset>
  );
}

export function PageSize({ nav }: { nav: TableNav }) {
  return (
    <Choice
      id={`${nav.prefix}per`}
      label="Records per page"
      list={nav.name}
      value={String(nav.size)}
      options={PAGE_SIZE_OPTIONS.map((n) => ({ value: String(n), label: String(n) }))}
      href={(v) => tableHref(nav, { size: Number(v) })}
    />
  );
}

/** Phones have no column headers: the same sorting, as two choices. */
export function SortControl({ nav }: { nav: TableNav }) {
  return (
    <div
      role="group"
      aria-label={`${nav.name} sorting`}
      className="flex flex-wrap items-center gap-3 md:hidden"
    >
      <Choice
        id={`${nav.prefix}sort`}
        label="Sort by"
        list={nav.name}
        value={nav.sort}
        options={nav.options.map((o) => ({ value: o.id, label: o.label }))}
        href={(sort) => tableHref(nav, { sort })}
      />
      <Choice
        id={`${nav.prefix}dir`}
        label="Order"
        list={nav.name}
        value={nav.dir}
        options={[
          { value: "asc", label: "Ascending" },
          { value: "desc", label: "Descending" },
        ]}
        href={(dir) => tableHref(nav, { dir: dir === "asc" ? "asc" : "desc" })}
      />
    </div>
  );
}
