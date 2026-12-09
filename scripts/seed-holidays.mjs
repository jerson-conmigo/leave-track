#!/usr/bin/env node
/**
 * npm run db:seed:holidays [-- --hosted] [--dry-run] [--include-unverified]
 *
 * TASK-086 — Philippine national holidays for 2026–2027 (supabase/holidays/ph-2026-2027.json) into
 * the holidays table. LOCAL stack by default; --hosted for the hosted project (database password
 * prompted, ref typed back to confirm). Insert-only and idempotent: a date that already has a live
 * holiday is left alone, nothing is ever updated or deleted, and a second run adds nothing.
 * Lunar-calendar holidays (verify:true) are skipped unless --include-unverified — a past holiday
 * can't be removed in the app, so a wrong date would stay.
 */
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { exitWith } from "./lib/local-only.mjs";
import { confirmWrite, openTarget, parseSeedArgs } from "./lib/seed-target.mjs";

const FILE = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
  "supabase",
  "holidays",
  "ph-2026-2027.json",
);
const KINDS = ["regular", "special_non_working", "company"];

/** Pure: the holidays to consider (validated), minus unverified ones unless asked for. */
export function holidaysFromFile(json, { includeUnverified = false } = {}) {
  const seen = new Set();
  const rows = json.holidays.map((h) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(h.date) || !KINDS.includes(h.kind) || !h.name?.trim()) {
      throw new Error(`holidays file: invalid entry ${JSON.stringify(h)}`);
    }
    if (seen.has(h.date)) throw new Error(`holidays file: duplicate date ${h.date}`);
    seen.add(h.date);
    return { date: h.date, name: h.name.trim(), kind: h.kind, verify: h.verify === true };
  });
  return rows.filter((h) => includeUnverified || !h.verify);
}

/** Pure: what a run would add and what it leaves alone, given the live holiday dates. */
export function planHolidays(rows, liveDates) {
  const live = new Set(liveDates);
  return {
    toAdd: rows.filter((h) => !live.has(h.date)),
    existing: rows.filter((h) => live.has(h.date)),
  };
}

/** Inserts the missing holidays inside `tx` and returns the plan. */
export async function seedHolidays(tx, rows) {
  const live = await tx`select holiday_date::text as d from holidays where removed_at is null`;
  const plan = planHolidays(
    rows,
    live.map((r) => r.d),
  );
  for (const h of plan.toAdd) {
    await tx`insert into holidays (holiday_date, name, kind) values (${h.date}, ${h.name}, ${h.kind})`;
  }
  return plan;
}

async function main() {
  const opts = parseSeedArgs(process.argv.slice(2), ["--include-unverified"]);
  const rows = holidaysFromFile(JSON.parse(readFileSync(FILE, "utf8")), {
    includeUnverified: "include-unverified" in opts.options,
  });
  const target = await openTarget(opts);
  process.stdout.write(`db:seed:holidays: ${target.label}${opts.dryRun ? " (dry run)" : ""}\n`);
  try {
    const live =
      await target.sql`select holiday_date::text as d from holidays where removed_at is null`;
    const plan = planHolidays(
      rows,
      live.map((r) => r.d),
    );
    for (const h of plan.toAdd)
      process.stdout.write(`  + ${h.date}  ${h.kind.padEnd(20)} ${h.name}\n`);
    const summary = `${plan.toAdd.length} to add; ${plan.existing.length} already there.`;
    if (opts.dryRun) return void process.stdout.write(`${summary} Dry run: nothing was written.\n`);
    if (plan.toAdd.length === 0) return void process.stdout.write(`${summary} Nothing to do.\n`);
    if (!(await confirmWrite(target, opts)))
      return void process.stdout.write("Not confirmed: nothing was written.\n");
    await target.sql.begin((tx) => seedHolidays(tx, rows));
    process.stdout.write(`Added ${plan.toAdd.length}; ${plan.existing.length} already there.\n`);
  } finally {
    await target.sql.end({ timeout: 5 });
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((error) => exitWith("db:seed:holidays", error));
}
