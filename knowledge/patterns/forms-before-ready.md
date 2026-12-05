# Server-rendered forms before the scripts run (TASK-076)

A form is visible before React attaches. Anything typed then is lost (react-hook-form resets it),
or stays on screen while the app holds something else (`useState`-controlled inputs), and a native
Submit puts named fields in the URL — a privacy problem for free text.

- Wrap the controls AND buttons of every server-rendered, client-handled form in
  `components/ui/ready-fieldset.tsx`.
- Forms that post to a server action with uncontrolled inputs don't need it; dialogs opened after
  load don't either.
- Test with the scripts held back (`e2e/early-input.mobile.spec.ts`), never by racing them.
