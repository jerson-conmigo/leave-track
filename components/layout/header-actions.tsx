import { CalendarPlus, ClipboardCheck, Wallet } from "lucide-react";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { canAccess } from "@/lib/auth/roles";
import type { Role } from "@/lib/data/types";
import { formatDays } from "@/lib/format";
import { cn } from "@/lib/utils";

export type BalanceChip = { name: string; days: number };

const ACTION = "min-h-9 gap-1.5";

/**
 * TASK-083 — quick actions in the header (from `md` up; the sidebar has everything on phones).
 * Every one follows the same rules as the sidebar: the role's route matrix, and "New request" and
 * the balance only when somebody can approve your requests (`canRequest`, TASK-045). The pending
 * count is part of the link's accessible name, not only a badge.
 */
export function HeaderActions({
  role,
  canRequest = true,
  pendingApprovals = 0,
  balance = null,
}: {
  role: Role;
  canRequest?: boolean;
  pendingApprovals?: number;
  balance?: BalanceChip | null;
}) {
  const showRequest = canRequest && canAccess("/requests/new", role);
  const showApprovals = canAccess("/approvals", role);
  const showBalance = canRequest && balance !== null;
  if (!showRequest && !showApprovals && !showBalance) return null;
  return (
    <div className="hidden items-center gap-2 md:flex">
      {showBalance ? (
        <Link
          href="/balance"
          data-slot="balance-chip"
          className={cn(buttonVariants({ variant: "ghost", size: "sm" }), ACTION, "font-normal")}
        >
          <Wallet aria-hidden className="size-4" />
          {/* The name comes from the content (WCAG 2.5.3): type, days, and what they are. */}
          <span className="hidden xl:inline">{balance.name}</span>
          <span className="sr-only xl:hidden">{balance.name}</span>
          <span className="font-medium">{formatDays(balance.days)}</span>
          <span className="sr-only">available</span>
        </Link>
      ) : null}
      {showApprovals ? (
        <Link
          href="/approvals"
          className={cn(buttonVariants({ variant: "outline", size: "sm" }), ACTION)}
        >
          <ClipboardCheck aria-hidden className="size-4" />
          Approvals
          {pendingApprovals > 0 ? (
            <>
              <span
                aria-hidden
                data-slot="approvals-count"
                className="rounded-full bg-primary px-1.5 text-xs leading-5 font-semibold text-primary-foreground"
              >
                {pendingApprovals > 99 ? "99+" : pendingApprovals}
              </span>
              <span className="sr-only">, {pendingApprovals} pending</span>
            </>
          ) : null}
        </Link>
      ) : null}
      {showRequest ? (
        <Link href="/requests/new" className={cn(buttonVariants({ size: "sm" }), ACTION)}>
          <CalendarPlus aria-hidden className="size-4" />
          New request
        </Link>
      ) : null}
    </div>
  );
}
