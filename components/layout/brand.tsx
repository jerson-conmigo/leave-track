import Link from "next/link";
import { LogoMark } from "@/components/layout/logo-mark";
import { cn } from "@/lib/utils";

/**
 * `themed` (TASK-083): inside the signed-in app the tile takes the user's role colour — the
 * `primary` token the shell remaps per role (TASK-047). Public pages keep the fixed brand colour.
 */
export function Brand({
  className,
  href = "/dashboard",
  themed = false,
}: {
  className?: string;
  href?: string;
  themed?: boolean;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "inline-flex min-h-11 min-w-0 items-center gap-2 rounded-md font-semibold tracking-tight focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
        className,
      )}
    >
      <span
        aria-hidden
        data-slot="brand-tile"
        className={cn(
          "flex size-8 shrink-0 items-center justify-center rounded-lg",
          themed ? "bg-primary text-primary-foreground" : "bg-brand text-brand-foreground",
        )}
      >
        <LogoMark />
      </span>
      <span className="truncate">LeaveTrack</span>
    </Link>
  );
}
