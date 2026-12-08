import { daysFromToday, expect, signInAs, test, USERS } from "./helpers";

/**
 * TASK-041 AC2 — exceeding a limit returns 429 in the error envelope. The reset hook clears the
 * (mock-mode) limiter between tests, so these never leak into other specs.
 */
const VACATION = "10000000-0000-4000-8000-000000000001";

test("submit: the 11th attempt in ten minutes is 429 RATE_LIMITED; another person is unaffected", async ({
  context,
  page,
}) => {
  await signInAs(context, "employee", USERS.ana);
  const attempt = () =>
    page.request.post("/api/leave-requests", { data: { leaveTypeId: VACATION } });
  for (let i = 0; i < 10; i++) expect((await attempt()).status()).toBe(400); // invalid, but counted
  const limited = await attempt();
  expect(limited.status()).toBe(429);
  expect(await limited.json()).toEqual({
    success: false,
    error: { code: "RATE_LIMITED", message: expect.stringContaining("too often") },
  });

  // Limits are per person: signing in as someone else on the same browser starts a fresh count.
  await signInAs(context, "manager", USERS.ben);
  const res = await page.request.post("/api/leave-requests", {
    data: {
      leaveTypeId: VACATION,
      startDate: daysFromToday(60),
      endDate: daysFromToday(61),
      reason: "Trip",
    },
  });
  expect(res.status()).not.toBe(429);
});

test("decisions: the 61st attempt in ten minutes is 429 RATE_LIMITED", async ({
  context,
  page,
}) => {
  await signInAs(context, "manager", USERS.ben);
  const id = "00000000-0000-4000-8000-0000000009a1"; // unknown request: 404 until limited
  const attempt = () =>
    page.request.post(`/api/leave-requests/${id}/decision`, { data: { decision: "approve" } });
  for (let i = 0; i < 60; i++) expect((await attempt()).status()).not.toBe(429);
  const limited = await attempt();
  expect(limited.status()).toBe(429);
  expect((await limited.json()).error.code).toBe("RATE_LIMITED");
});
