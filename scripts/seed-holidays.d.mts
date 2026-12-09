export type SeedHoliday = { date: string; name: string; kind: string; verify: boolean };
export function holidaysFromFile(
  json: { holidays: { date: string; name: string; kind: string; verify?: boolean }[] },
  opts?: { includeUnverified?: boolean },
): SeedHoliday[];
export function planHolidays(
  rows: SeedHoliday[],
  liveDates: string[],
): { toAdd: SeedHoliday[]; existing: SeedHoliday[] };
