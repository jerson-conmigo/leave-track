# Retro — TASK-068 date picker, TASK-076 forms before ready (Done; Product Owner sign-off 2026-12-04)

- Found by an "intermittent" test: it was a real defect (typed input erased; reason in the URL on
  early Submit). Treat a flaky test as a possible product bug until the cause is shown.
- An older test depended on the old click behaviour (a click extending a complete range). It showed
  only when the FULL browser suite ran: run it before calling a behaviour change finished.
- TASK-076 not verified on real sign-in: the profile password form (mock data doesn't render it).
- Follow-up not in scope: other client-handled forms added later must use ReadyFieldset.
- Releasing the lock fades controls from disabled to enabled: an axe scan taken at that instant
  reported Submit's contrast (2 of 60 runs; 0 of 60 when the test waits for ready). The shared
  `seriousA11yViolations` helper now waits for no locked form and finishes transitions.
- Three `leave-calendar.spec.ts` tests and one in `request-form.mobile.spec.ts` set up by typing both
  dates and then clicking to extend; under TASK-068 they type only the start. Assertions unchanged.
- Full unit runs must also use `caffeinate`: a sleeping Mac produced nine 15-minute "failures".

## Independent review (pr-verifier): PASS WITH ISSUES, findings 1–6 fixed afterwards

A refused Submit now ends the waiting state; locked calendar days and compensation cards look
locked (`[fieldset:disabled_&]` — a disabled fieldset doesn't match `disabled:` on a label); "1 day
at most"; new tests for the waiting reset and for HR's maximum reaching the calendar (each shown
failing with its line broken); early-input tests run at all three sizes; the password form's server
render is checked. The fixes themselves have NOT been independently reviewed.

Open: five-digit year crash (TASK-077); a backdated Sick start survives a change to Vacation
(refused by the server); demo sign-in only: a very early Submit says "Choose who to sign in as";
real sign-in of the password form, screen readers, Safari / Firefox / real phones not verified.

## Follow-up review (PASS WITH ISSUES), both findings fixed afterwards

- Unavailable calendar days faded twice while locked (cell × button): the locked fade now skips
  cells already marked unavailable.
- With only a start typed the picker offered "submit for one day", which the form refuses: that
  phrase now needs both dates. It KEEPS waiting after a refused Submit there, because the end date
  really is missing (a Product Owner-approved exception to "submitting resets").
- These two fixes were not independently reviewed (Product Owner decision).
