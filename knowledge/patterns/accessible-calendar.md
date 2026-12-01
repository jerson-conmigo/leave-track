# Accessible date calendar (learned in TASK-060)

- **Label in name (axe `label-content-name-mismatch`, WCAG 2.5.3).** react-day-picker's default
  day label ("Wednesday, December 2nd, 2026") doesn't contain the visible "2" as a word. Override
  `labels.labelDayButton` so the number stands alone: "Wednesday 2 December 2026, selected,
  weekend, not counted as a leave day" (`lib/calendar/day-kind.ts`).
- **Don't build accessible names with `Intl`.** Node's ICU and browsers punctuate long dates
  differently ("Saturday, 13 March" vs "Saturday 13 March"); spell weekday/month names out so tests
  and every browser agree.
- **Muted ≠ disabled.** Days that don't count (weekends, holidays) get a modifier class only — no
  `disabled` matcher, no `aria-disabled` — and the reason goes in the accessible name plus helper
  text, so colour is never the only signal.
- **Fluid columns.** Seven fixed 40px cells overflow a 320px screen inside a padded card; let the
  week row share the width (`flex-1`) and keep cells 44px tall for the tap-target rule.
- Keep the typed date inputs next to the calendar and in sync (keyboard / fast entry, existing
  tests); the shown month follows a typed start date.
