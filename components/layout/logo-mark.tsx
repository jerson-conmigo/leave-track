import { cn } from "@/lib/utils";

/**
 * TASK-083 — the LeaveTrack mark: a calendar page with a check, drawn in `currentColor` so the
 * tile behind it sets the colours. Decorative: the brand name is always beside it.
 */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn("size-5", className)}
    >
      <rect x="4" y="5" width="16" height="15" rx="3" />
      <path d="M8 3v4M16 3v4M4 10h16" />
      <path d="m8.5 15 2.5 2.5 4.5-5" />
    </svg>
  );
}
