import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { ApprovalFilters } from "@/components/approvals/approval-filters";
import { AUDIT_DATE_NOTE, AuditFilters } from "@/components/audit/audit-filters";
import { AuditTable } from "@/components/audit/audit-table";
import {
  listHref,
  ListPager,
  RangeErrorNotice,
  StaleCursorNotice,
} from "@/components/filters/list-pager";
import { PageSize } from "@/components/filters/page-size";
import { RequestFilters } from "@/components/leave/request-filters";
import { resolveCursor } from "@/lib/pagination/page";
import { encodeCursor } from "@/lib/pagination/cursor";

// TASK-070: the forms navigate with the app router, which a static render doesn't mount.
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn() }),
  useSearchParams: () => new URLSearchParams(),
}));

/**
 * TASK-050 (phase 4) — the filter forms are plain GET forms with native controls and no cursor
 * field; the pager is two links; the notices say what happened.
 */
const TYPES = [{ id: "10000000-0000-4000-8000-000000000001", name: "Vacation" as const }];
const PEOPLE = [{ id: "00000000-0000-4000-8000-000000000101", name: "Ana Reyes" }];
const html = (el: React.ReactElement) => renderToStaticMarkup(el);

const forms = {
  requests: html(createElement(RequestFilters, { types: TYPES, value: {} })),
  approvals: html(createElement(ApprovalFilters, { people: PEOPLE, types: TYPES, value: {} })),
  audit: html(createElement(AuditFilters, { employees: PEOPLE, types: TYPES, value: {} })),
};
const names = (markup: string) => [...markup.matchAll(/ name="([^"]+)"/g)].map((m) => m[1]);

describe("filter forms", () => {
  it.each([
    ["requests", ["status", "type", "from", "to"]],
    ["approvals", ["person", "type", "from", "to"]],
    ["audit", ["employee", "type", "action", "from", "to"]],
  ] as const)("/%s: GET, native controls, labelled, no cursor and no free text", (page, fields) => {
    const markup = forms[page];
    expect(markup).toContain('method="get"');
    expect(markup).toContain(`action="/${page}"`);
    expect(names(markup)).toEqual(fields);
    expect(markup).not.toMatch(/type="(text|search|hidden)"|role="combobox"/);
    for (const [, id] of markup.matchAll(/<(?:select|input) id="([^"]+)"/g)) {
      expect(markup).toContain(`<label for="${id}"`);
    }
    expect(markup).toContain(`href="/${page}">Clear filters`);
  });

  it("the approvals form offers no status; the audit form calls it Action", () => {
    expect(forms.approvals).not.toContain("Status");
    expect(forms.audit).toContain(">Action</label>");
    for (const a of ["Submitted", "Approved", "Rejected", "Cancelled"]) {
      expect(forms.audit).toContain(`>${a}</option>`);
    }
  });

  it("the audit form says how its dates relate to PHT", () => {
    expect(AUDIT_DATE_NOTE).toMatch(/UTC days/);
    expect(forms.audit).toContain("PHT (UTC+8)");
  });

  it("keeps the chosen values; an unlisted one is shown as such, never as 'All'", () => {
    const markup = html(
      createElement(ApprovalFilters, {
        people: PEOPLE,
        types: TYPES,
        value: { employeeId: "00000000-0000-4000-8000-000000000999", from: "2027-01-04" },
      }),
    );
    expect(markup).toMatch(/<option value="[^"]+999" selected="">Not in this list<\/option>/);
    expect(markup).toContain('value="2027-01-04"');
  });
});

describe("pager and notices", () => {
  const pager = (newestHref: string | null, olderHref: string | null) =>
    html(createElement(ListPager, { label: "Event log pages", newestHref, olderHref }));

  it("first page: Older only", () => {
    const out = pager(null, "/audit?cursor=x");
    expect(out).toContain('aria-label="Event log pages"');
    expect(out).toContain('href="/audit?cursor=x">Older');
    expect(out).not.toContain("Newest");
  });

  it("last page: Newest, and says there is nothing older", () => {
    const out = pager("/audit", null);
    expect(out).toContain("Newest");
    expect(out).toContain("No older records");
    expect(out).not.toContain(">Older");
  });

  it("links carry only what is set", () => {
    expect(listHref("/audit", { from: "2027-01-01", to: undefined, action: "" })).toBe(
      "/audit?from=2027-01-01",
    );
    expect(listHref("/audit", {})).toBe("/audit");
    expect(listHref("/audit", { rcursor: "a" }, "#x")).toBe("/audit?rcursor=a#x");
  });

  it("a stale cursor is reported; a good one or none is not", () => {
    const good = encodeCursor("mine", {}, { t: "2026-12-02T08:00:00.000001Z", i: TYPES[0]!.id });
    expect(resolveCursor(good, "mine", {})).toMatchObject({ stale: false });
    expect(resolveCursor(undefined, "mine", {})).toEqual({ after: null, stale: false });
    expect(resolveCursor(good, "mine", { status: "approved" })).toEqual({
      after: null,
      stale: true,
    });
    expect(html(createElement(StaleCursorNotice))).toContain("newest records");
    expect(html(createElement(RangeErrorNotice))).toContain("Check the dates");
  });
});

describe("records per page", () => {
  const markup = html(
    createElement(PageSize, {
      action: "/audit",
      label: "Event log page size",
      id: "audit-per",
      value: 10,
      keep: { action: "approved", rper: "5", cursor: undefined },
    }),
  );

  it("offers 5, 10, 20 and 100 with the current one selected, and a button to apply", () => {
    expect([...markup.matchAll(/<option value="(\d+)"/g)].map((m) => Number(m[1]))).toEqual([
      5, 10, 20, 100,
    ]);
    expect(markup).toContain('<option value="10" selected="">');
    expect(markup).toContain('<label for="audit-per"');
    expect(markup).toContain(">Show</button>");
  });

  it("carries the filters and the other list's size, never a cursor", () => {
    expect(names(markup)).toEqual(["action", "rper", "per"]);
  });

  it("filtering keeps a chosen size, both on Apply and on Clear", () => {
    const out = html(
      createElement(RequestFilters, { types: TYPES, value: {}, keep: { per: "20" } }),
    );
    expect(out).toContain('type="hidden" name="per" value="20"');
    expect(out).toContain('href="/requests?per=20">Clear filters');
  });
});

describe("the audit count never reads as a total", () => {
  it("says how many records are on this page", () => {
    const entry = {
      id: "1",
      requestId: "2",
      employeeName: "Ana Reyes",
      leaveType: "Vacation" as const,
      startDate: "2027-01-04",
      endDate: "2027-01-04",
      days: 1,
      action: "submitted" as const,
      actorName: "Ana Reyes",
      occurredAt: "2026-12-01T00:00:00Z",
      requestDecided: false,
    };
    expect(html(createElement(AuditTable, { entries: [entry] }))).toContain(
      "1 record on this page",
    );
  });
});
