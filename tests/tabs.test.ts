import { describe, expect, it } from "vitest";
import { parseTab } from "@/lib/tabs";

const TABS = [{ id: "a" }, { id: "b" }, { id: "c" }] as const;

describe("parseTab (TASK-083)", () => {
  it("returns an offered id, the first for anything else", () => {
    expect(parseTab("b", TABS)).toBe("b");
    expect(parseTab(undefined, TABS)).toBe("a");
    expect(parseTab("nope", TABS)).toBe("a");
    expect(parseTab("__proto__", TABS)).toBe("a");
    expect(parseTab(["c", "b"], TABS)).toBe("c");
    expect(parseTab(42, TABS)).toBe("a");
  });
});
