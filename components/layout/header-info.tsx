import { CalendarDays } from "lucide-react";
import { ROLE_LABEL } from "@/lib/auth/roles";
import type { Role } from "@/lib/data/types";
import { APP_TIME_ZONE_LABEL, formatPhtDate } from "@/lib/time";

/**
 * TASK-083 — who you are acting as and today's date in Philippine Time (the date the business
 * rules use). The role is written out; its colour (the `accent` token the shell remaps per role,
 * TASK-047) is decoration. Rendered on the server per request.
 */
export function HeaderInfo({ role, now = new Date() }: { role: Role; now?: Date }) {
  return (
    <div className="hidden items-center gap-3 text-sm lg:flex">
      <span
        data-slot="role-badge"
        className="rounded-full bg-accent px-2.5 py-0.5 text-xs font-medium text-accent-foreground"
      >
        {ROLE_LABEL[role]}
      </span>
      <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-muted-foreground">
        <CalendarDays aria-hidden className="size-4" />
        <time dateTime={now.toISOString()}>{formatPhtDate(now.toISOString())}</time>
        <span className="sr-only">{APP_TIME_ZONE_LABEL}</span>
      </span>
    </div>
  );
}
