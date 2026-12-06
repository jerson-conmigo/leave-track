import { describe, expect, it } from "vitest";
import { LEAVE_TYPE_META, leaveTypeMeta } from "@/components/leave/leave-type-badge";

/** B25 (TASK-043) — a leave type the UI doesn't know yet gets a neutral look, never a crash. */
describe("leaveTypeMeta", () => {
  it("known types keep their own icon and colours", () => {
    for (const name of ["Vacation", "Sick", "Unpaid", "CTO"] as const) {
      expect(leaveTypeMeta(name)).toBe(LEAVE_TYPE_META[name]);
    }
  });

  it("an unknown type gets the neutral icon and theme colours", () => {
    const meta = leaveTypeMeta("Bereavement");
    expect(meta.icon).toBeDefined();
    expect(meta).toMatchObject({ text: "text-foreground", subtle: "bg-muted" });
  });
});
