/**
 * TASK-045 — first / last name from one display name, as the users_display_name trigger does:
 * the last word is the last name ("Ana Reyes" → Ana / Reyes; "Cher" → Cher / "").
 */
export function splitName(name: string): { firstName: string; lastName: string } {
  const t = name.trim();
  if (!/\s/.test(t)) return { firstName: t, lastName: "" };
  return { firstName: t.replace(/\s+\S+$/, ""), lastName: t.replace(/^.*\s/, "") };
}

/** users.name as the database derives it. */
export function displayName(firstName: string, lastName: string): string {
  return `${firstName.trim()} ${lastName.trim()}`.trim();
}
