/**
 * TASK-062 (D2) — how a leave type is NAMED on screen. The stored name never changes (code
 * branches on attributes such as `accrues`, never on this text). The long form explains an
 * acronym where employees read it (pickers, balance cards, notifications); compact badges and
 * HR tables keep the short name. See docs/ui-glossary.md.
 */
const LONG: Readonly<Record<string, string>> = {
  CTO: "CTO (time off in lieu)",
};

export function leaveTypeLabel(name: string, { long = false }: { long?: boolean } = {}): string {
  return long ? (LONG[name] ?? name) : name;
}
