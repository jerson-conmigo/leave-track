import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

/**
 * TASK-069 — the one wrapper every loading screen uses, so a screen reader hears exactly ONE
 * "Loading…" per page (a single status region; the skeleton blocks themselves carry no text).
 * `name` says which page layout this is (data-loading) so a test can tell the layouts apart;
 * `className` mirrors the page's own wrapper (e.g. a centred `max-w-2xl` column).
 */
export function PageLoading({
  name,
  className,
  children,
}: {
  name: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      data-loading={name}
      className={className}
    >
      <span className="sr-only">Loading…</span>
      {children}
    </div>
  );
}

/**
 * Same box as PageHeader (title line, 1–2 description lines, optional action button), so the
 * real heading lands where the placeholder was.
 */
export function PageHeaderSkeleton({
  lines = 1,
  action = false,
}: {
  lines?: 1 | 2;
  action?: boolean;
}) {
  return (
    <div
      className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between"
      aria-hidden
    >
      <div className="min-w-0">
        <Skeleton className="h-8 w-48 max-w-full" />
        <div className="mt-2 grid gap-1">
          <Skeleton className="h-4 w-72 max-w-full" />
          {lines === 2 ? <Skeleton className="h-4 w-96 max-w-full" /> : null}
        </div>
      </div>
      {action ? <Skeleton className="h-11 w-full sm:w-36 md:h-9" /> : null}
    </div>
  );
}

/** A section title row ("Your balance" … "Details"), as on the dashboard. */
export function SectionHeadingSkeleton({ link = true }: { link?: boolean }) {
  return (
    <div className="mb-3 flex items-center justify-between" aria-hidden>
      <Skeleton className="h-6 w-40" />
      {link ? <Skeleton className="h-4 w-16" /> : null}
    </div>
  );
}

/** The right-aligned button row some pages have under the header ("Add policy", "Add user"). */
export function ActionRowSkeleton({ className }: { className?: string }) {
  return (
    <div className={cn("mb-8 flex justify-end", className)} aria-hidden>
      <Skeleton className="h-11 w-32 md:h-9" />
    </div>
  );
}

/** A bordered block for an empty-state card or a section the page fills in later. */
export function BlockSkeleton({ className }: { className?: string }) {
  return <Skeleton className={cn("w-full rounded-lg", className)} aria-hidden />;
}

/** A label above a field, as in every form. */
export function FieldSkeleton({ label = "w-24" }: { label?: string }) {
  return (
    <div className="grid gap-1.5" aria-hidden>
      <Skeleton className={cn("h-4", label)} />
      <Skeleton className="h-11 w-full md:h-9" />
    </div>
  );
}
