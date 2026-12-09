export function parseSeedArgs(
  argv: string[],
  extra?: string[],
): { hosted: boolean; dryRun: boolean; yes: boolean; options: Record<string, string | true> };
export function hostedUrl(input: { ref: string; password: string; poolerUrl: string }): string;
