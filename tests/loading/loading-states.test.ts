import { readdirSync, statSync } from "node:fs";
import path from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

// The /requests loading file reads the address (it also draws /requests/new).
vi.mock("next/navigation", () => ({ usePathname: () => "/requests" }));

/**
 * TASK-069 — every signed-in page has a loading layout of its own, and each one announces
 * "Loading…" exactly once (one status region; no stray live regions or text from the skeleton).
 */
const ROOT = path.resolve(import.meta.dirname, "../../app/(app)");

function folders(dir: string): string[] {
  return readdirSync(dir)
    .map((name) => path.join(dir, name))
    .filter((p) => statSync(p).isDirectory())
    .flatMap((p) => [p, ...folders(p)]);
}

const pageFolders = [ROOT, ...folders(ROOT)].filter((d) => {
  try {
    return statSync(path.join(d, "page.tsx")).isFile();
  } catch {
    return false;
  }
});
const rel = (d: string) => path.relative(ROOT, d) || "(app)";

describe("loading layouts", () => {
  it("finds the signed-in pages", () => {
    expect(pageFolders.length).toBeGreaterThanOrEqual(17);
  });

  it.each(pageFolders.map((d) => [rel(d), d] as const))(
    "%s has its own loading.tsx",
    (_name, dir) => {
      expect(statSync(path.join(dir, "loading.tsx")).isFile()).toBe(true);
    },
  );

  const loadingFolders = [ROOT, ...folders(ROOT)].filter((d) => {
    try {
      return statSync(path.join(d, "loading.tsx")).isFile();
    } catch {
      return false;
    }
  });

  it.each(loadingFolders.map((d) => [rel(d), d] as const))(
    "%s renders one status region, one busy flag and one 'Loading…'",
    async (_name, dir) => {
      const mod = (await import(/* @vite-ignore */ path.join(dir, "loading.tsx"))) as {
        default: () => React.ReactElement;
      };
      const html = renderToStaticMarkup(createElement(mod.default));
      expect(html.match(/role="status"/g)).toHaveLength(1);
      expect(html.match(/aria-busy="true"/g)).toHaveLength(1);
      expect(html.match(/Loading…/g)).toHaveLength(1);
      expect(html).not.toMatch(/aria-live="assertive"/);
      // Each layout names its own page, so a test can tell which one is on screen.
      const expected = rel(dir) === "(app)" ? "app" : rel(dir).replace(/\//g, "-");
      expect(html).toContain(`data-loading="${expected}"`);
    },
  );
});
