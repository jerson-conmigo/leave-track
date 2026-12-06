import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { BalanceChart } from "@/components/analytics/balance-chart";
import { MarkerShape } from "@/components/analytics/chart-theme";
import { PersonChart } from "@/components/analytics/person-chart";
import { UsageChart } from "@/components/analytics/usage-chart";
import { monthInitial, monthLong, viewSubject } from "@/lib/analytics/labels";
import { loadAnalytics } from "@/lib/analytics/service";
import { LEAVE_TYPE_IDS, USER_IDS } from "@/lib/data/mock/fixtures";

/**
 * TASK-048 (AC2) — the charts (Recharts) are described images with text alternatives: a titled,
 * described frame plus tables holding every plotted number and the NAME of whose leave it is.
 * Leave types are told apart by name, icon and shape, never colour alone. (Layout at 320px, the
 * rendered SVG and axe are in e2e/analytics.mobile.spec.ts.)
 */
const VAC = { id: LEAVE_TYPE_IDS.Vacation, name: "Vacation" as const };
const SICK = { id: LEAVE_TYPE_IDS.Sick, name: "Sick" as const };
const ANA = { id: USER_IDS.ana, name: "Ana Reyes" };
const JORDAN = { id: USER_IDS.jordan, name: "Jordan Lee" };
const raw = {
  people: 2,
  members: [ANA, JORDAN],
  types: [VAC, SICK],
  firstYear: 2026,
  lastYear: 2026,
  usage: [
    { userId: ANA.id, typeId: VAC.id, month: "2026-03", days: 2.5 },
    { userId: JORDAN.id, typeId: SICK.id, month: "2026-03", days: 1 },
    { userId: JORDAN.id, typeId: SICK.id, month: "2026-04", days: 1 },
  ],
  balance: [
    { typeId: VAC.id, month: "2026-01", balance: 12 },
    { typeId: VAC.id, month: "2026-06", balance: -1.5 }, // below zero
    { typeId: SICK.id, month: "2026-06", balance: 5 },
  ],
};
const load = (params: object = {}) =>
  loadAnalytics(
    { userId: USER_IDS.ben, role: "manager" },
    { year: "2026", ...params },
    { now: new Date("2026-06-15T00:00:00Z"), store: { get: async () => raw } },
  );
const team = await load();
const oneAna = await load({ person: ANA.id });
const html = (el: Parameters<typeof renderToStaticMarkup>[0]) => renderToStaticMarkup(el);

describe.each([
  ["usage", () => html(createElement(UsageChart, { view: team })), "usage-chart"],
  ["balance", () => html(createElement(BalanceChart, { view: team })), "balance-chart"],
  ["person", () => html(createElement(PersonChart, { view: team })), "person-chart"],
] as const)("%s chart", (_name, render, id) => {
  const out = render();

  it("is one image with a title and a description (its text alternative)", () => {
    expect(out).toMatch(
      new RegExp(`<div role="img" aria-labelledby="${id}-title" aria-describedby="${id}-desc"`),
    );
    expect(out).toContain(`id="${id}-title"`);
    expect(out).toContain(`id="${id}-desc"`);
  });

  it("says WHOSE leave it is in the title block", () => {
    expect(out).toContain("My team · 2 people");
  });

  it("names every leave type outside the colours (legend with icons, table headers)", () => {
    expect(out).toMatch(/<ul aria-label="Leave types"/);
    for (const name of ["Vacation", "Sick"]) expect(out).toContain(name);
  });
});

describe("tables hold the plotted numbers", () => {
  it("usage: each month and a total row", () => {
    const out = html(createElement(UsageChart, { view: team }));
    expect(out).toMatch(/<th scope="row"[^>]*>Mar<\/th><td[^>]*>2\.5<\/td><td[^>]*>1<\/td>/);
    expect(out).toMatch(/<th scope="row"[^>]*>Apr<\/th><td[^>]*>0<\/td><td[^>]*>1<\/td>/);
    expect(out).toMatch(/<tfoot>.*Total.*2\.5.*2/s);
    expect(out).toContain("busiest month is March");
    expect(out).toContain("Ana Reyes 2.5, Jordan Lee 1"); // who, in the text alternative
  });

  it("balance: months not yet ended show a dash, a negative balance is printed as is", () => {
    const out = html(createElement(BalanceChart, { view: team }));
    expect(out).toMatch(/<th scope="row"[^>]*>Jun<\/th><td[^>]*>-1\.5<\/td><td[^>]*>5<\/td>/);
    expect(out).toMatch(/<th scope="row"[^>]*>Jul<\/th><td[^>]*>—<\/td><td[^>]*>—<\/td>/);
  });

  it("person: a row per person with full names, types and a total", () => {
    const out = html(createElement(PersonChart, { view: team }));
    expect(out).toMatch(
      /<th scope="row"[^>]*>Ana Reyes<\/th><td[^>]*>2\.5<\/td><td[^>]*>0<\/td><td[^>]*>2\.5<\/td>/,
    );
    expect(out).toMatch(
      /<th scope="row"[^>]*>Jordan Lee<\/th><td[^>]*>0<\/td><td[^>]*>2<\/td><td[^>]*>2<\/td>/,
    );
    expect(out).toContain("Most leave in 2026: Ana Reyes 2.5 days, Jordan Lee 2 days.");
  });
});

describe("one person chosen", () => {
  it("the charts are titled with that person's name", () => {
    expect(oneAna.person).toEqual(ANA);
    for (const el of [UsageChart, BalanceChart]) {
      expect(html(createElement(el, { view: oneAna }))).toContain("Ana Reyes");
    }
    expect(viewSubject(oneAna)).toBe("Ana Reyes");
  });
});

describe("labels and markers", () => {
  it("names the month in full and gives the initial for the axis", () => {
    expect(monthLong("2026-03")).toBe("March 2026");
    expect(monthInitial("2026-03")).toBe("M");
    expect(monthInitial("2026-12")).toBe("D");
  });

  it("describes whose figures they are", () => {
    expect(viewSubject({ scope: "me", person: null, people: 1 })).toBe("Your leave");
    expect(viewSubject({ scope: "org", person: null, people: 9 })).toBe("Organisation · 9 people");
    expect(viewSubject({ scope: "team", person: null, people: 1 })).toBe("My team · 1 person");
  });

  it("each marker shape is its own element — not only a colour", () => {
    const draw = (shape: "circle" | "square" | "triangle" | "diamond") =>
      html(
        createElement("svg", null, createElement(MarkerShape, { shape, x: 5, y: 5, color: "red" })),
      );
    expect(draw("circle")).toContain("<circle");
    expect(draw("square")).toContain("<rect");
    expect(draw("triangle")).toMatch(/<polygon points="5,0\.5/);
    expect(draw("diamond")).toMatch(/<polygon points="5,0\.5 9\.5,5/);
  });
});
