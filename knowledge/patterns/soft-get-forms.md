# GET forms that update without a reload (TASK-070)

- `components/filters/soft-form.tsx`: react-hook-form holds the values, `router.push` inside a
  transition navigates to the address a native GET submit would build. The transition keeps the old
  content on screen and gives a busy flag.
- Follow the URL with `useForm({ values })`; don't key the form on its values (that drops focus).
- A server-rendered form still needs `ReadyFieldset`.
- Apply-on-selection only on a committed choice: the styled dropdown, with typing blocked while it
  is closed. A native `<select>` can change on every arrow key.
