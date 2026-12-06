import { describe, expect, it, vi } from "vitest";
import { getHref } from "@/components/filters/soft-form";

vi.mock("next/navigation", () => ({ useRouter: vi.fn() }));

/** TASK-070 — the address is the one a native GET submit would build. */
describe("getHref", () => {
  it("keeps every field in order, including empty ones", () => {
    expect(
      getHref("/requests", [
        ["status", "approved"],
        ["type", ""],
        ["from", "2026-08-01"],
        ["to", ""],
      ]),
    ).toBe("/requests?status=approved&type=&from=2026-08-01&to=");
  });

  it("keeps the section anchor after the query", () => {
    expect(getHref("/audit#resolution-events-heading", [["rper", "20"]])).toBe(
      "/audit?rper=20#resolution-events-heading",
    );
  });

  it("encodes values the way a form does", () => {
    expect(getHref("/calendar", [["person", "a b&c"]])).toBe("/calendar?person=a+b%26c");
  });
});
