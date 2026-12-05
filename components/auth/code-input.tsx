import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

/**
 * TASK-046 — a 6-digit one-time code field (authenticator app or email). Numeric keypad on
 * phones, the browser's one-time-code autofill, spaces allowed (the server strips them).
 */
export function CodeInput({
  id,
  label,
  hint,
  disabled,
}: {
  id: string;
  label: string;
  hint?: string;
  disabled?: boolean;
}) {
  const hintId = hint ? `${id}-hint` : undefined;
  return (
    <div className="grid gap-2">
      <Label htmlFor={id}>{label}</Label>
      <Input
        id={id}
        name="code"
        inputMode="numeric"
        autoComplete="one-time-code"
        pattern="[0-9 ]{6,7}"
        maxLength={7}
        required
        aria-describedby={hintId}
        disabled={disabled}
        className="max-w-48 font-mono text-lg tracking-widest"
      />
      {hint ? (
        <p id={hintId} className="text-sm text-muted-foreground">
          {hint}
        </p>
      ) : null}
    </div>
  );
}
