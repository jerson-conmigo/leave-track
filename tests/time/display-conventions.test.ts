import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

/**
 * TASK-049 (D1) — every place that shows a TIMESTAMP goes through lib/format `formatDateTime`
 * (Philippine Time). Nobody formats a timestamp on their own, so none can quietly show UTC or the
 * browser's zone — and none can differ between server and client.
 */
const root = path.resolve(__dirname, "../..");
const files = (dir: string): string[] =>
  readdirSync(path.join(root, dir)).flatMap((f) => {
    const p = path.join(dir, f);
    return statSync(path.join(root, p)).isDirectory() ? files(p) : /\.(ts|tsx)$/.test(f) ? [p] : [];
  });
const source = ["app", "components", "lib"].flatMap(files);
const read = (f: string) => readFileSync(path.join(root, f), "utf8");
const allowedToFormat = new Set(["lib/format.ts", "lib/time.ts"]);

describe("timestamp display convention", () => {
  it("only lib/format.ts and lib/time.ts format dates (Intl, toLocale*, time-zone names)", () => {
    const offenders = source
      .filter((f) => !allowedToFormat.has(f))
      .filter((f) =>
        /\.toLocale(Date|Time)?String\(|Intl\.DateTimeFormat|timeZoneName/.test(read(f)),
      );
    expect(offenders).toEqual([]);
  });

  it("no user-facing text shows 'UTC' as the display zone", () => {
    const offenders = source
      .filter((f) => f.endsWith(".tsx"))
      .filter((f) => /["'`>][^"'`<]*\b\d{1,2}:\d{2}\s?(AM|PM)?\s?UTC\b/.test(read(f)));
    expect(offenders).toEqual([]);
  });

  it("formatDate (date-only: it reads the UTC date) is never given a timestamp", () => {
    // Timestamp fields shown as a date go through formatTimestampDate (the Philippine date).
    const TIMESTAMP_FIELDS =
      /formatDate\(\s*[\w.?]*\b(createdAt|decidedAt|respondBy|occurredAt|updatedAt|asOf|readAt|proposedAt|cancelledAt|removedAt|changedAt|sentAt|lastAccrualAt)\b[^)]*\)/;
    const offenders = source
      .filter((f) => f !== "lib/format.ts")
      .filter((f) => TIMESTAMP_FIELDS.test(read(f)));
    expect(offenders).toEqual([]);
  });

  it("the 12 components that show timestamps all use the shared formatDateTime", () => {
    const users = source
      .filter((f) => f.startsWith("components/") && /\bformatDateTime\b/.test(read(f)))
      .sort();
    expect(users).toEqual([
      "components/audit/audit-table.tsx",
      "components/audit/resolution-event-table.tsx",
      "components/holidays/holiday-table.tsx",
      "components/payroll/payroll-table.tsx",
      "components/policies/policy-history.tsx",
      "components/profile/identity-changes.tsx",
      "components/profile/mfa-settings.tsx",
      "components/settings/setting-history.tsx",
      "components/users/identity-events.tsx",
      "components/users/identity-queue.tsx",
      "components/users/user-events.tsx",
      "components/work-requests/work-request-list.tsx",
    ]);
    for (const f of users) {
      expect(read(f), f).toMatch(/import \{[^}]*\bformatDateTime\b[^}]*\} from "@\/lib\/format"/);
    }
  });

  it("formatDateTime delegates to the PHT formatter (and nothing else)", () => {
    const format = read("lib/format.ts");
    expect(format).toMatch(
      /export function formatDateTime\(iso: string\): string \{\s*return formatPhtDateTime\(iso\);/,
    );
    expect(read("lib/time.ts")).toMatch(/timeZone: APP_TIME_ZONE/);
    expect(read("lib/time.ts")).toMatch(/APP_TIME_ZONE = "Asia\/Manila"/);
  });
});
