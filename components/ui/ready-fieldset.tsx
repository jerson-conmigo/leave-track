"use client";

import { useSyncExternalStore } from "react";

/**
 * TASK-076 — keeps a form's controls disabled until the page can actually receive input. A
 * server-rendered form is visible before its scripts run: text typed then was erased (or stayed on
 * screen while the app held something else), and an early Submit put field values in the URL.
 *
 * The server render and hydration use `false`; React then switches to `true`. A form mounted by
 * navigating inside the app is ready at once. `display: contents` keeps the form's layout, and a
 * disabled fieldset disables every native control in it.
 */
const never = () => () => {};

export function ReadyFieldset({ children }: { children: React.ReactNode }) {
  const ready = useSyncExternalStore(
    never,
    () => true,
    () => false,
  );
  return (
    <fieldset disabled={!ready} aria-busy={!ready} className="contents">
      <span role="status" className="sr-only">
        {ready ? "" : "Getting the form ready…"}
      </span>
      {children}
    </fieldset>
  );
}
