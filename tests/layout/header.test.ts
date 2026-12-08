import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { Brand } from "@/components/layout/brand";
import { HeaderActions } from "@/components/layout/header-actions";
import { HeaderInfo } from "@/components/layout/header-info";

vi.mock("next/link", () => ({
  default: ({ href, children, ...rest }: { href: string; children: React.ReactNode }) =>
    createElement("a", { href, ...rest }, children),
}));

/** TASK-083 — the role-themed logo and the header's quick actions follow the role matrix. */
const html = (el: React.ReactElement) => renderToStaticMarkup(el);

describe("Brand", () => {
  it("takes the role colour (the primary token) only inside the app", () => {
    expect(html(createElement(Brand, { themed: true }))).toContain("bg-primary");
    const publicBrand = html(createElement(Brand, {}));
    expect(publicBrand).toContain("bg-brand");
    expect(publicBrand).not.toContain("bg-primary");
  });

  it("draws the mark as decoration beside the name", () => {
    const out = html(createElement(Brand, {}));
    expect(out).toContain("<svg");
    expect(out).toContain("LeaveTrack");
  });
});

describe("HeaderActions", () => {
  const balance = { name: "Vacation", days: 11.25 };

  it("an employee gets New request and the balance, but no Approvals", () => {
    const out = html(createElement(HeaderActions, { role: "employee", balance }));
    expect(out).toContain('href="/requests/new"');
    expect(out).toContain("11.25 days");
    expect(out).toContain(">available<");
    expect(out).not.toContain('href="/approvals"');
  });

  it("a manager gets Approvals with the count in its accessible name", () => {
    const out = html(
      createElement(HeaderActions, { role: "manager", pendingApprovals: 3, balance }),
    );
    expect(out).toContain(", 3 pending");
    expect(out).toContain('href="/requests/new"');
  });

  it("no pending requests: no badge", () => {
    const out = html(createElement(HeaderActions, { role: "hr_admin", canRequest: false }));
    expect(out).toContain("Approvals");
    expect(out).not.toContain("approvals-count");
    expect(out).not.toContain("pending");
  });

  it("nobody can approve you: no New request and no balance (TASK-045)", () => {
    const out = html(
      createElement(HeaderActions, { role: "hr_admin", canRequest: false, balance }),
    );
    expect(out).not.toContain("/requests/new");
    expect(out).not.toContain("balance-chip");
  });

  it("an employee who cannot request has nothing to show", () => {
    expect(html(createElement(HeaderActions, { role: "employee", canRequest: false }))).toBe("");
  });
});

describe("HeaderInfo", () => {
  it("writes the role out and shows today's date in Philippine Time", () => {
    // 20:00 UTC on 7 Dec is already 8 Dec in Manila.
    const out = html(
      createElement(HeaderInfo, { role: "hr_admin", now: new Date("2026-12-07T20:00:00Z") }),
    );
    expect(out).toContain("HR Admin");
    expect(out).toContain("Dec 8, 2026");
    expect(out).toContain("PHT");
  });
});
