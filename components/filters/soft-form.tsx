"use client";

import { Loader2 } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  createContext,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useTransition,
} from "react";
import { FormProvider, useForm, useFormContext } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { DateField } from "@/components/ui/date-field";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import { ReadyFieldset } from "@/components/ui/ready-fieldset";

/**
 * TASK-070 — a GET form that updates the page without reloading it. react-hook-form holds the
 * values (and follows the URL on Back / Clear without rebuilding the fields, so focus stays put);
 * on submit the router navigates to the SAME address a native GET submit would. The navigation is
 * a transition: the current content stays on screen while the button shows it is busy.
 */
const Pending = createContext(false);

/** `path?query#hash` for a native-style GET submit of `data` to `action`. */
export function getHref(action: string, data: Iterable<[string, FormDataEntryValue]>): string {
  const [path, hash] = action.split("#") as [string, string?];
  const query = new URLSearchParams([...data].map(([k, v]) => [k, String(v)])).toString();
  return `${path}?${query}${hash ? `#${hash}` : ""}`;
}

export function SoftForm({
  action,
  label,
  values,
  className,
  auto = false,
  children,
}: {
  action: string;
  /** Accessible name of the form. */
  label: string;
  /**
   * TASK-083: apply on change instead of on submit — no Apply button. Debounced; a date applies
   * only once it is complete (or cleared), and an unchanged address is not navigated to again.
   */
  auto?: boolean;
  /** What the URL currently says, one entry per field ("" = not set). */
  values: Record<string, string>;
  className?: string;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const form = useForm<Record<string, string>>({ values });
  // The fields show what the ADDRESS says after every navigation — also when the filter values are
  // unchanged (Back after a page-size change) or the server ignored one: edits that were never
  // applied don't linger beside results they didn't produce.
  const search = useSearchParams().toString();
  const pathname = usePathname();
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const { reset } = form;
  const current = JSON.stringify(values);
  useLayoutEffect(() => {
    reset(JSON.parse(current) as Record<string, string>);
  }, [search, current, reset]);
  return (
    <FormProvider {...form}>
      <form
        method="get"
        action={action}
        aria-label={label}
        className={className}
        onChange={
          auto
            ? (event) => {
                const target = event.target as unknown as HTMLInputElement;
                // A half-typed date reads as empty: wait until it is complete.
                if (target.type === "date" && target.validity?.badInput) return;
                const formEl = event.currentTarget;
                clearTimeout(timer.current);
                timer.current = setTimeout(() => {
                  const href = getHref(action, new FormData(formEl));
                  if (href === `${pathname}?${search}`) return;
                  startTransition(() => router.replace(href, { scroll: false }));
                }, 300);
              }
            : undefined
        }
        onSubmit={(event) => {
          event.preventDefault();
          clearTimeout(timer.current);
          const data = new FormData(event.currentTarget);
          startTransition(() => router.push(getHref(action, data)));
        }}
      >
        <ReadyFieldset>
          <Pending value={pending}>{children}</Pending>
        </ReadyFieldset>
        {auto ? (
          <span role="status" className="sr-only">
            {pending ? "Updating results…" : ""}
          </span>
        ) : null}
      </form>
    </FormProvider>
  );
}

export function SoftSelect({
  name,
  defaultValue,
  ...props
}: Omit<React.ComponentProps<"select">, "name"> & { name: string }) {
  const { register } = useFormContext<Record<string, string>>();
  return <NativeSelect defaultValue={defaultValue} {...props} {...register(name)} />;
}

export function SoftInput({
  name,
  ...props
}: Omit<React.ComponentProps<"input">, "name"> & { name: string }) {
  const { register } = useFormContext<Record<string, string>>();
  return <Input {...props} {...register(name)} />;
}

export function SoftDate({
  name,
  ...props
}: Omit<React.ComponentProps<"input">, "name" | "type"> & { name: string }) {
  const { register } = useFormContext<Record<string, string>>();
  return <DateField {...props} {...register(name)} />;
}

/**
 * The submit button. While the page updates, a spinner takes the icon's place (and screen readers
 * are told).
 */
export function SoftSubmit({
  icon,
  children,
  ...props
}: React.ComponentProps<typeof Button> & { icon?: React.ReactNode }) {
  const pending = useContext(Pending);
  return (
    <>
      <Button type="submit" aria-disabled={pending || undefined} {...props}>
        {pending ? <Loader2 className="animate-spin" aria-hidden /> : icon}
        {children}
      </Button>
      <span role="status" className="sr-only">
        {pending ? "Updating results…" : ""}
      </span>
    </>
  );
}

/**
 * "Clear filters": a link to the unfiltered list that also empties the fields at once — the address
 * may not change at all if nothing had been applied.
 */
export function SoftClear({
  fields,
  onClick,
  ...props
}: React.ComponentProps<typeof Link> & { fields: string[] }) {
  const { reset } = useFormContext<Record<string, string>>();
  return (
    <Link
      {...props} // includes the button styling passed down by <Button asChild>
      onClick={(event) => {
        onClick?.(event);
        reset(Object.fromEntries(fields.map((f) => [f, ""])));
      }}
    />
  );
}
