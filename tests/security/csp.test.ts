import { describe, expect, it } from "vitest";
import { buildCsp, newNonce } from "@/lib/security/csp";

/** TASK-041 AC1 — the nonce-based policy. */
describe("buildCsp", () => {
  const scriptSrc = (csp: string) => csp.split("; ").find((d) => d.startsWith("script-src"))!;

  it("allows scripts only from self or with this request's nonce", () => {
    const src = scriptSrc(buildCsp("abc123", false));
    expect(src).toBe("script-src 'self' 'nonce-abc123'");
    expect(src).not.toContain("unsafe-inline");
    expect(src).not.toContain("unsafe-eval");
    expect(src).not.toContain("strict-dynamic");
  });

  it("only development adds eval and websockets", () => {
    const dev = buildCsp("n", true);
    expect(scriptSrc(dev)).toContain("'unsafe-eval'");
    expect(dev).toContain("connect-src 'self' ws: wss:");
    const prod = buildCsp("n", false);
    expect(prod).not.toContain("unsafe-eval");
    expect(prod).toContain("connect-src 'self'");
    expect(prod).not.toContain("ws:");
  });

  it("keeps the other directives", () => {
    const csp = buildCsp("n", false);
    for (const d of ["frame-ancestors 'none'", "object-src 'none'", "base-uri 'self'"]) {
      expect(csp).toContain(d);
    }
  });
});

describe("newNonce", () => {
  it("is unique per call and safe inside a header", () => {
    const nonces = new Set(Array.from({ length: 50 }, newNonce));
    expect(nonces.size).toBe(50);
    for (const n of nonces) expect(n).toMatch(/^[A-Za-z0-9+/=]{16,}$/);
  });
});
