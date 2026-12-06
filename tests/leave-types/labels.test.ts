import { describe, expect, it } from "vitest";
import { leaveTypeLabel } from "@/lib/leave-types/labels";

/** TASK-062 (D2) — the acronym is explained where employees read it; badges stay short. */
describe("leaveTypeLabel", () => {
  it("long form explains CTO; other types and the short form are the stored name", () => {
    expect(leaveTypeLabel("CTO", { long: true })).toBe("CTO (time off in lieu)");
    expect(leaveTypeLabel("CTO")).toBe("CTO");
    expect(leaveTypeLabel("Vacation", { long: true })).toBe("Vacation");
  });
});
