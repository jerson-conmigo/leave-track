import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { AuthShell } from "@/components/auth/auth-shell";
import { StatusScreen } from "@/components/layout/status-screen";
import { FileQuestion } from "lucide-react";

// TASK-082: the public pages' shared frame.
describe("AuthShell", () => {
  const html = renderToStaticMarkup(
    createElement(AuthShell, null, createElement("h1", null, "Sign in")),
  );

  it("always renders the page's own content inside <main>", () => {
    expect(html).toMatch(/<main[^>]*>.*<h1>Sign in<\/h1>/s);
  });

  it("hides the decorative app backdrop from assistive technology", () => {
    const backdrop = html.match(/<div aria-hidden="true"[^>]*pointer-events-none[^>]*>/)?.[0] ?? "";
    expect(backdrop).toContain("hidden"); // not shown below md
    expect(html).not.toContain("Time off, without the email chains.");
  });

  it("puts the logo inside the card, before the page content", () => {
    expect(html.indexOf("LeaveTrack")).toBeGreaterThan(html.indexOf("rounded-2xl"));
    expect(html.indexOf("LeaveTrack")).toBeLessThan(html.indexOf("<h1>Sign in</h1>"));
  });

  it("links the brand to /login, not the signed-in dashboard", () => {
    expect(html).toContain('href="/login"');
    expect(html).not.toContain('href="/dashboard"');
  });
});

describe("StatusScreen brand header", () => {
  const props = { icon: FileQuestion, title: "Not here", description: "Gone." };

  it("shows the brand only when asked", () => {
    expect(renderToStaticMarkup(createElement(StatusScreen, props))).not.toContain("LeaveTrack");
    expect(renderToStaticMarkup(createElement(StatusScreen, { ...props, brand: true }))).toContain(
      "LeaveTrack",
    );
  });
});
