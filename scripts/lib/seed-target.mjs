/**
 * TASK-086 — where a seeder writes: the LOCAL stack (default) or, only with --hosted, the hosted
 * project. Hosted needs the database password (SUPABASE_DB_PASSWORD or a hidden prompt — never
 * stored or printed) and, unless --yes, the project ref typed back as confirmation. Every seeder
 * is insert-only and runs in ONE transaction; --dry-run runs it all and rolls it back.
 */
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import readline from "node:readline";
import postgres from "postgres";
import { hostOf, LocalOnlyError, readLocalStatus } from "./local-only.mjs";

export const DEFAULT_REF = "qtxwwjraqcuaewyljplt";

/** Pure: the flags a seeder understands. Unknown flags are refused (a typo must not write). */
export function parseSeedArgs(argv, extra = []) {
  const known = new Set(["--hosted", "--dry-run", "--yes", ...extra]);
  const out = { hosted: false, dryRun: false, yes: false, options: {} };
  for (const a of argv) {
    const [flag, value] = a.split("=", 2);
    if (!known.has(flag) && !extra.includes(flag))
      throw new LocalOnlyError(`unknown option ${flag}`);
    if (flag === "--hosted") out.hosted = true;
    else if (flag === "--dry-run") out.dryRun = true;
    else if (flag === "--yes") out.yes = true;
    else out.options[flag.slice(2)] = value ?? true;
  }
  return out;
}

/** Pure: the hosted connection string — only ever a Supabase pooler / database host. */
export function hostedUrl({ ref, password, poolerUrl }) {
  if (!password) throw new LocalOnlyError("the database password is required for --hosted.");
  const base = new URL(poolerUrl || "postgresql://postgres@localhost:5432/postgres");
  if (!/\.(pooler\.supabase\.com|supabase\.co)$/.test(base.hostname)) {
    throw new LocalOnlyError(
      `the hosted host (${hostOf(poolerUrl)}) is not a Supabase host. Run: npx supabase link --project-ref ${ref}`,
    );
  }
  base.username = `postgres.${ref}`;
  base.password = password;
  return base.toString();
}

export function ask(question, { hidden = false } = {}) {
  return new Promise((resolve) => {
    const rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout,
      terminal: true,
    });
    if (hidden) {
      const write = rl._writeToOutput;
      rl._writeToOutput = (s) => (s.includes(question) ? write.call(rl, s) : undefined);
    }
    rl.question(question, (answer) => {
      rl.close();
      if (hidden) process.stdout.write("\n");
      resolve(answer.trim());
    });
  });
}

/** Opens the target. Returns { sql, hosted, label, ref }. */
export async function openTarget(opts, { cwd = process.cwd() } = {}) {
  let url;
  let ref = null;
  if (opts.hosted) {
    ref = process.env.SUPABASE_PROJECT_REF || DEFAULT_REF;
    const file = path.join(cwd, "supabase", ".temp", "pooler-url");
    const poolerUrl = existsSync(file) ? readFileSync(file, "utf8").trim() : "";
    const password =
      process.env.SUPABASE_DB_PASSWORD || (await ask("Database password: ", { hidden: true }));
    url = hostedUrl({ ref, password, poolerUrl });
  } else {
    url = readLocalStatus({ cwd }).DB_URL;
  }
  const sql = postgres(url, { max: 1, prepare: false, onnotice: () => {} });
  return {
    sql,
    hosted: opts.hosted,
    ref,
    label: opts.hosted ? `HOSTED project ${ref}` : "LOCAL Supabase stack",
  };
}

/** Hosted writes ask for the ref back, unless --yes or --dry-run. */
export async function confirmWrite(target, opts) {
  if (!target.hosted || opts.dryRun || opts.yes) return true;
  const typed = await ask(`Write to the HOSTED project? Type its ref (${target.ref}) to confirm: `);
  return typed === target.ref;
}

export class DryRun extends Error {}
