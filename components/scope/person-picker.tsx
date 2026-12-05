"use client";

import { Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { Controller, useForm } from "react-hook-form";
import { getHref } from "@/components/filters/soft-form";
import { ReadyFieldset } from "@/components/ui/ready-fieldset";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

/** The styled dropdown can't hold "" as a value; the URL still gets `person=` for everyone. */
const EVERYONE = "everyone";

/**
 * "Whose leave?": narrow a view to one person in the viewer's scope, by name. The server only
 * honours people inside the viewer's scope (lib/scope). Shared by Analytics and the Calendar.
 * Shown when there is more than one person to choose from.
 *
 * TASK-070: choosing a person updates the page at once, without a reload. It acts only on a
 * COMMITTED choice (click or Enter in the open list): arrowing, or typing on the closed control,
 * never navigates (WCAG 3.2.2).
 */
export function PersonPicker({
  action,
  hidden,
  members,
  personId,
  id = "scope-person",
}: {
  /** The page to navigate to, e.g. "/analytics". */
  action: string;
  /** Fields to carry along (view, year, month, …). */
  hidden: Record<string, string>;
  members: { id: string; name: string }[];
  personId: string | null;
  id?: string;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const current = members.some((m) => m.id === personId) ? personId! : EVERYONE;
  const { control } = useForm({ values: { person: current } });
  if (members.length < 2) return null;

  const show = (person: string) => {
    const data: [string, string][] = [
      ...Object.entries(hidden),
      ["person", person === EVERYONE ? "" : person],
    ];
    startTransition(() => router.push(getHref(action, data)));
  };

  return (
    <form onSubmit={(e) => e.preventDefault()}>
      <ReadyFieldset>
        <div className="grid min-w-0 gap-1.5 sm:max-w-sm">
          <label htmlFor={id} className="text-sm font-medium">
            Person
          </label>
          <div className="flex items-center gap-2">
            <Controller
              control={control}
              name="person"
              render={({ field }) => (
                <Select
                  value={field.value}
                  onValueChange={(person) => {
                    field.onChange(person);
                    show(person);
                  }}
                >
                  <SelectTrigger
                    id={id}
                    className="w-full min-w-0 bg-background text-base md:text-sm"
                    onKeyDown={(e) => {
                      // Typing on the CLOSED control would pick a name (and navigate).
                      if (e.key.length === 1 && e.key !== " ") e.preventDefault();
                    }}
                  >
                    {/* Named from the start: before the page is ready the list isn't there to name it. */}
                    <SelectValue>
                      {members.find((m) => m.id === field.value)?.name ??
                        `Everyone in this view (${members.length})`}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={EVERYONE}>
                      Everyone in this view ({members.length})
                    </SelectItem>
                    {members.map((m) => (
                      <SelectItem key={m.id} value={m.id}>
                        {m.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
            {pending ? <Loader2 className="size-4 shrink-0 animate-spin" aria-hidden /> : null}
          </div>
          <span role="status" className="sr-only">
            {pending ? "Updating results…" : ""}
          </span>
        </div>
      </ReadyFieldset>
    </form>
  );
}
