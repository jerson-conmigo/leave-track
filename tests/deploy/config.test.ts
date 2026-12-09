import { existsSync, readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { REQUIRED_WHEN_DEPLOYED } from "@/lib/env";

/** TASK-087 — the deployment files agree with each other and with the app. */
const root = path.resolve(import.meta.dirname, "../..");
const read = (f: string) => readFileSync(path.join(root, f), "utf8");
const vercel = JSON.parse(read("vercel.json")) as {
  git?: { deploymentEnabled?: unknown };
  crons: { path: string; schedule: string }[];
};
const ci = read(".github/workflows/ci.yml");

describe("vercel.json", () => {
  it("has a route for every cron path", () => {
    for (const { path: cronPath } of vercel.crons) {
      expect(existsSync(path.join(root, "app", `${cronPath}/route.ts`)), cronPath).toBe(true);
    }
  });

  it("runs each job at most once a day (free-plan limit)", () => {
    for (const { schedule } of vercel.crons) {
      const [minute, hour, day] = schedule.split(" ");
      expect(minute).toMatch(/^\d+$/);
      expect(hour).toMatch(/^\d+$/);
      expect(day).toBeDefined();
    }
  });

  it("leaves deploying to the pipeline, so migrations always come first", () => {
    expect(vercel.git?.deploymentEnabled).toBe(false);
  });
});

describe("pipeline", () => {
  it("deploys only after the fast checks and the migrations", () => {
    expect(ci).toMatch(/deploy:[\s\S]*?needs: \[checks, db-push\]/);
    expect(ci).toMatch(/db-push:[\s\S]*?needs: checks/);
  });

  it("keeps the slow test suite off the deploy path (for now)", () => {
    expect(ci).not.toMatch(/^ {2}(quality|e2e):/m);
  });

  it("uses action versions that run on Node 24 (v4 targets the deprecated Node 20)", () => {
    expect(ci).not.toMatch(/actions\/(checkout|setup-node)@v4/);
  });

  it("targets the hosted database explicitly and never cancels a run on main", () => {
    expect(ci).toContain("supabase db push --remote");
    expect(ci).toContain("cancel-in-progress: ${{ github.event_name == 'pull_request' }}");
  });

  it("no longer carries the retired scheduler or host files", () => {
    expect(existsSync(path.join(root, "netlify.toml"))).toBe(false);
    expect(existsSync(path.join(root, ".github/workflows/scheduled-jobs.yml"))).toBe(false);
    expect(readdirSync(path.join(root, "app/api/jobs"))).not.toContain("resolution-expiry");
  });
});

describe("deploy runbook", () => {
  it("lists every variable a deployed environment requires", () => {
    const readme = read("README.md");
    for (const name of REQUIRED_WHEN_DEPLOYED) expect(readme, name).toContain(`\`${name}\``);
  });
});
