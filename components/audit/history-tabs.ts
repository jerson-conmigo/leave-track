/** TASK-073 — the three change histories under /audit's "Change history" tab (`?history=`). */
export const HISTORY_TABS = [
  { id: "settings", label: "Settings changes" },
  { id: "users", label: "User changes" },
  { id: "identity", label: "Identity changes" },
] as const;
export type HistoryTab = (typeof HISTORY_TABS)[number]["id"];
