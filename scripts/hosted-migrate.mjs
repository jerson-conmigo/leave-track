#!/usr/bin/env node
/**
 * npm run db:migrate:hosted — link and push migrations to the HOSTED Supabase project, asking for
 * the access token and database password each time (typed hidden, handed only to the child
 * process, never stored or printed). Add --dry-run to preview.
 *
 * The project ref is not a secret: SUPABASE_PROJECT_REF, or the default below.
 */
import { spawnSync } from "node:child_process";
import readline from "node:readline";
import { supabaseBin } from "./lib/local-only.mjs";

const DEFAULT_REF = "qtxwwjraqcuaewyljplt";

function askHidden(question) {
  return new Promise((resolve) => {
    const rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout,
      terminal: true,
    });
    const write = rl._writeToOutput;
    rl._writeToOutput = (s) => (s.includes(question) ? write.call(rl, s) : undefined);
    rl.question(question, (answer) => {
      rl.close();
      process.stdout.write("\n");
      resolve(answer.trim());
    });
  });
}

const ref = process.env.SUPABASE_PROJECT_REF || DEFAULT_REF;
const token =
  process.env.SUPABASE_ACCESS_TOKEN || (await askHidden("Supabase access token (sbp_…): "));
const password = process.env.SUPABASE_DB_PASSWORD || (await askHidden("Database password: "));
if (!token || !password) {
  process.stderr.write("db:migrate:hosted: a token and a database password are required.\n");
  process.exit(1);
}

const env = { ...process.env, SUPABASE_ACCESS_TOKEN: token, SUPABASE_DB_PASSWORD: password };
const run = (args) => spawnSync(supabaseBin(), args, { stdio: "inherit", env }).status ?? 1;

process.stdout.write(`db:migrate:hosted: hosted project ${ref}\n`);
if (run(["link", "--project-ref", ref, "--password", password]) !== 0) process.exit(1);
process.exit(run(["db", "push", "--remote", "--password", password, ...process.argv.slice(2)]));
