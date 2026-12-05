import {
  CalendarDays,
  CalendarOff,
  Clock4,
  type LucideIcon,
  Thermometer,
  TreePalm,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { LeaveTypeName } from "@/lib/data/types";
import { cn } from "@/lib/utils";

export const LEAVE_TYPE_META: Record<
  LeaveTypeName,
  { icon: LucideIcon; text: string; subtle: string; bar: string }
> = {
  Vacation: {
    icon: TreePalm,
    text: "text-leave-vacation",
    subtle: "bg-leave-vacation-subtle",
    bar: "bg-leave-vacation",
  },
  Sick: {
    icon: Thermometer,
    text: "text-leave-sick",
    subtle: "bg-leave-sick-subtle",
    bar: "bg-leave-sick",
  },
  Unpaid: {
    icon: CalendarOff,
    text: "text-leave-unpaid",
    subtle: "bg-leave-unpaid-subtle",
    bar: "bg-leave-unpaid",
  },
  // TASK-038 Phase B: compensatory time off, credited by approved holiday / rest day work.
  CTO: {
    icon: Clock4,
    text: "text-leave-cto",
    subtle: "bg-leave-cto-subtle",
    bar: "bg-leave-cto",
  },
};

type LeaveTypeMeta = (typeof LEAVE_TYPE_META)[LeaveTypeName];

/**
 * B25 (TASK-043): a leave type the UI doesn't know yet (added in the database) gets a neutral
 * look instead of crashing — the name still shows, with a generic icon and theme colours.
 */
const NEUTRAL_META: LeaveTypeMeta = {
  icon: CalendarDays,
  text: "text-foreground",
  subtle: "bg-muted",
  bar: "bg-muted-foreground",
};

export function leaveTypeMeta(name: string): LeaveTypeMeta {
  return (LEAVE_TYPE_META as Record<string, LeaveTypeMeta>)[name] ?? NEUTRAL_META;
}

/** Leave type chip — icon + label, never color alone (WCAG 1.4.1). */
export function LeaveTypeBadge({ type, className }: { type: LeaveTypeName; className?: string }) {
  const { icon: Icon, text, subtle } = leaveTypeMeta(type);
  return (
    <Badge
      variant="outline"
      className={cn("border-transparent font-medium", subtle, text, className)}
    >
      <Icon aria-hidden />
      {type}
    </Badge>
  );
}
