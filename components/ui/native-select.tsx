import { ChevronDown } from "lucide-react";
import * as React from "react";
import { controlClass } from "@/components/ui/input";
import { cn } from "@/lib/utils";

/**
 * TASK-074: a native `<select>` in the shared control look. It is the one dropdown for forms that
 * must work as a plain GET/POST form (filters, TASK-070) or hold a value from `useState`; the
 * Radix `Select` serves react-hook-form dialogs. Both share `controlClass`.
 */
const NativeSelect = React.forwardRef<HTMLSelectElement, React.ComponentProps<"select">>(
  ({ className, children, ...props }, ref) => (
    <div className="relative min-w-0">
      <select
        ref={ref}
        data-slot="native-select"
        className={cn(controlClass, "appearance-none pr-9", className)}
        {...props}
      >
        {children}
      </select>
      <ChevronDown
        className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted-foreground"
        aria-hidden
      />
    </div>
  ),
);
NativeSelect.displayName = "NativeSelect";

export { NativeSelect };
