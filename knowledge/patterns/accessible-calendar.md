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

## The month grid and list (learned in TASK-049)

- **A calendar grid is a real `<table>`:** a caption, `th scope="col"` weekday headers (Monday first),
  one `td` per day. Days with leave carry LINKS (few tab stops); the cell text itself is plain text.
  The list (an `ol` of headed days) is the equivalent, not a different feature.
- **Compact below `md`:** seven columns share the width, so a phone cell is the day number plus a
  count that opens the day. Weekday heads become single letters (visible, `aria-hidden`) with the full
  day name `sr-only` — the short names don't fit 320px at 200% text.
- **Label in name for links:** the link's visible text ("4", "+1 more") must be inside its accessible
  name ("4 people out on Thursday 10 December 2026", "+1 more on …").
- **Never `block` a table or a flex list to show it.** `className="block"` turns a `<table>` into a
  block (the columns then size from their content and overflow at 200% text) and strips `flex`/`gap`
  from a list. A forced layout sets the element's OWN display (`table`, `flex`); the hidden state is
  `hidden`, which also removes it from the accessibility tree (only one layout is read).
- **Say it in words:** weekend and holiday cells are muted AND labelled ("Weekend", "Holiday: …"); pending
  leave is dashed AND says "Pending approval"; today is a filled number AND announced.

## Range selection (TASK-068)

- Decide the new range from the CLICKED day (`lib/calendar/range-selection.ts`), not from the range
  the library computes.
- One click gives start = end, indistinguishable from a one-day leave: keep an explicit "waiting
  for the end" state, tied to the values so typing or reset ends it.
- Apply a maximum length only while choosing the end, and say why days are off.
- A `hover:` style on day buttons also hits selected days: restate the selected fill on hover.

## Showing more than one month (TASK-071)

Pass `numberOfMonths` for only the months that fit (ResizeObserver, width in rem). Do not render two
and hide one with CSS: react-day-picker thinks the hidden month is shown, so arrow keys move focus
into it and focus is lost.
