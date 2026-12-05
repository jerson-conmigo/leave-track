# Retro — TASK-077 unusual years on the leave request page (awaiting validation)

A date box can hold a year of any length. Date arithmetic threw (crash, everything typed lost), a
year like 9999 stalled the page while counting days, and 0001 displayed as 1901.

Fix: `lib/calendar/usable-date.ts` — the page computes only with real dates from 1900 to 2999 and
counts days only up to 1,100; the boxes keep what was typed; validation shows the existing
"Enter a valid … date." message. The shared schema and server validation are unchanged.

Pattern: never feed a raw input value to date arithmetic; mask it first.

Probed, no crash: work request date, request filter date, holiday dialog date (years 20271, 9999).
Not probed: the conflict-handling date box (only shown when a conflict exists).

## Independent review: sent back, then fixed

- Retyping the year of a filled date flashed "Enter a valid … date.": held while that box has focus
  and its year still starts with 0 (Enter or leaving it shows it). My test had only typed into an
  untouched box.
- A flaky test of mine: the styled dropdown returns focus late; wait for it before typing.
- Added a page test for the 1,100-day cut-off; the calendar now stops at 31 December 2999.

## Backlog (older than this task)

- On /requests/new, the FIRST press of the calendar's Next month right after typing a date does
  nothing; the second works. Same with the committed code before TASK-068/076/077. Cause not
  investigated.
