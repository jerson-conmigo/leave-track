import * as React from "react";
import { Input } from "@/components/ui/input";

/** TASK-074: the one date field — a native date input in the shared control look. */
const DateField = React.forwardRef<
  HTMLInputElement,
  Omit<React.ComponentProps<typeof Input>, "type">
>((props, ref) => <Input ref={ref} type="date" {...props} />);
DateField.displayName = "DateField";

export { DateField };
