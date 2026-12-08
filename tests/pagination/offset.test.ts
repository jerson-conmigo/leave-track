import { describe, expect, it } from "vitest";
import { parseTableParams, tableParams } from "@/lib/pagination/offset";

describe("TASK-072 — table parameters", () => {
  it("defaults; only allowlisted sorts; bad page and anchor are reported", () => {
    expect(parseTableParams({}, "mine")).toMatchObject({
      page: 1,
      size: 10,
      sort: "created",
      dir: "desc",
      anchor: null,
      badPage: false,
      badAnchor: false,
    });
    const bad = parseTableParams(
      { page: "0", sort: "r.id; drop", dir: "x", anchor: "2026-02-30T00:00:00.000000Z" },
      "mine",
    );
    expect(bad).toMatchObject({ page: 1, sort: "created", anchor: null });
    expect(bad).toMatchObject({ badPage: true, badAnchor: true });
  });

  it("the second list reads its own parameters, and links omit defaults", () => {
    const anchor = "2026-12-01T00:00:00.000001Z";
    const r = parseTableParams(
      { rpage: "3", rsort: "by", page: "9", ranchor: anchor },
      "audit",
      "r",
    );
    expect(r).toMatchObject({ page: 3, sort: "by", anchor });
    expect(tableParams(r, "audit", anchor, "r")).toEqual({
      rper: undefined,
      rsort: "by",
      rdir: undefined,
      ranchor: anchor,
    });
  });
});
