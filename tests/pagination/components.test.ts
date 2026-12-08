import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { ApprovalFilters } from "@/components/approvals/approval-filters";
import { AUDIT_DATE_NOTE, AuditFilters } from "@/components/audit/audit-filters";
import { AuditTable } from "@/components/audit/audit-table";
import { listHref, RangeErrorNotice } from "@/components/filters/list-pager";
import { nextSort, tableHref, type TableNav } from "@/components/table/table-nav";
import { TablePagination, pageNumbers } from "@/components/table/table-pagination";
import { RequestFilters } from "@/components/leave/request-filters";

// TASK-070: the forms navigate with the app router, which a static render doesn't mount.
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
  usePathname: () => "/",
  useSearchParams: () => new URLSearchParams(),
}));

/**
 * TASK-050 (phase 4) — the filter forms are plain GET forms with native controls and no cursor
 * field. TASK-072 — numbered page links and sorting links.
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

  it("TASK-083: every filter form applies as you choose — no Apply button, Clear stays", () => {
    for (const page of ["requests", "approvals", "audit"] as const) {
      expect(forms[page]).not.toContain("Apply filters");
      expect(forms[page]).toContain("Clear filters");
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

const nav: TableNav = {
  name: "Event log",
  path: "/audit",
  prefix: "",
  params: { action: "approved", rper: "5", anchor: "2026-12-01T00:00:00.000001Z" },
  sort: "when",
  dir: "desc",
  size: 10,
  options: [
    { id: "when", label: "When" },
    { id: "employee", label: "Employee" },
  ],
};

describe("numbered pages", () => {
  it("links keep the view; page 1 carries no page parameter", () => {
    expect(tableHref(nav, { page: 3 })).toBe(
      "/audit?action=approved&rper=5&anchor=2026-12-01T00%3A00%3A00.000001Z&page=3",
    );
    expect(tableHref(nav, { page: 1 })).not.toContain("&page=");
    expect(tableHref(nav, { size: 20 })).toContain("per=20");
    expect(nextSort(nav, "when")).toEqual({ sort: "when", dir: "asc" });
    expect(nextSort(nav, "employee")).toEqual({ sort: "employee", dir: "asc" });
  });

  it("shows the total, the neighbours and the ends, and Go to page", () => {
    expect(pageNumbers(5, 20)).toEqual([1, "gap", 4, 5, 6, "gap", 20]);
    const out = html(
      createElement(TablePagination, {
        nav,
        result: { items: [], total: 41, page: 2, pages: 5, newer: 0, anchor: "a" },
      }),
    );
    expect(out).toContain("Page 2 of 5 · 41 records");
    expect(out).toContain('aria-current="page"');
    expect(out).toContain("Go to page");
    expect(out).not.toContain(">Show<");
  });

  it("filtering keeps a chosen size, both on Apply and on Clear", () => {
    const out = html(
      createElement(RequestFilters, { types: TYPES, value: {}, keep: { per: "20" } }),
    );
    expect(out).toContain('type="hidden" name="per" value="20"');
    expect(out).toContain('href="/requests?per=20">Clear filters');
    expect(listHref("/audit", {})).toBe("/audit");
    expect(html(createElement(RangeErrorNotice))).toContain("Check the dates");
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
