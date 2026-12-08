export const RESOLUTION_TABS = [
  { id: "needs", label: "Needs proposal" },
  { id: "awaiting", label: "Awaiting employee" },
  { id: "declined", label: "Declined – review" },
  { id: "history", label: "History" },
] as const;
export type ResolutionTab = (typeof RESOLUTION_TABS)[number]["id"];

export function parseResolutionTab(value: unknown): ResolutionTab {
  return RESOLUTION_TABS.some((t) => t.id === value) ? (value as ResolutionTab) : "needs";
}
