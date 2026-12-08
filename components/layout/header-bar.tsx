"use client";

import { ChevronRight } from "lucide-react";
import { usePathname } from "next/navigation";
import { activeHref, navItemsFor } from "@/components/layout/nav-items";
import type { Role } from "@/lib/data/types";

const GROUP_LABEL = { me: "My leave", manage: "Manage" } as const;

/**
 * TASK-083 — "Section › Page" in the header's empty space, from the same nav the sidebar uses (so
 * it never shows a page the role can't open). Hidden on phones, where the page's own heading is
 * already at the top; a plain `nav` landmark, with the current page marked for assistive tech.
 */
export function HeaderBar({ role, canRequest = true }: { role: Role; canRequest?: boolean }) {
  const pathname = usePathname();
  const items = navItemsFor(role, { canRequest });
  const href = activeHref(pathname, items);
  const item = items.find((i) => i.href === href);
  if (!item) return <div className="flex-1" />;
  return (
    <nav aria-label="Breadcrumb" className="hidden min-w-0 flex-1 sm:block">
      <ol className="flex min-w-0 items-center gap-1.5 text-sm">
        <li className="shrink-0 text-muted-foreground">{GROUP_LABEL[item.group]}</li>
        <li aria-hidden className="shrink-0 text-muted-foreground">
          <ChevronRight className="size-4" />
        </li>
        <li aria-current="page" className="min-w-0 truncate font-medium">
          {item.label}
        </li>
      </ol>
    </nav>
  );
}
