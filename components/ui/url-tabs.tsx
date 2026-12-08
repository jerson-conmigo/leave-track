"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { listHref } from "@/components/filters/list-pager";
import { cn } from "@/lib/utils";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export type UrlTab = { id: string; label: string };

/**
 * shadcn Tabs whose open tab lives in the URL (`?tab=`), so a refresh, Back and a shared link all
 * land on the same tab. The server renders and queries only the open tab: `children` is its panel.
 * Changing tab keeps `keep` (e.g. filters) and drops every other parameter, so a tab starts at
 * page 1. The first tab is the default and carries no parameter.
 */
export function UrlTabs({
  path,
  param = "tab",
  tabs,
  current,
  keep = {},
  defaultInUrl = false,
  label,
  className,
  children,
}: {
  path: string;
  param?: string;
  tabs: readonly UrlTab[];
  current: string;
  keep?: Record<string, string | undefined>;
  /** Write the first tab to the URL too (when the server's default may differ from it). */
  defaultInUrl?: boolean;
  /** Accessible name of the tab list. */
  label: string;
  className?: string;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [, startTransition] = useTransition();
  // One choice is no choice: no tab list (e.g. an employee's calendar has only My leave).
  if (tabs.length < 2)
    return <div className={cn("flex flex-col gap-4", className)}>{children}</div>;
  return (
    <Tabs
      value={current}
      className={className}
      onValueChange={(id) =>
        startTransition(() =>
          router.push(
            listHref(path, {
              ...keep,
              [param]: !defaultInUrl && id === tabs[0]?.id ? undefined : id,
            }),
            {
              scroll: false,
            },
          ),
        )
      }
    >
      <TabsList aria-label={label}>
        {tabs.map((t) => (
          <TabsTrigger key={t.id} value={t.id}>
            {t.label}
          </TabsTrigger>
        ))}
      </TabsList>
      <TabsContent value={current}>{children}</TabsContent>
    </Tabs>
  );
}
