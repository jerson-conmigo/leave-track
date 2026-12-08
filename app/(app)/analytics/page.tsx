import { ChartColumn } from "lucide-react";
import type { Metadata } from "next";
import { BalanceChart } from "@/components/analytics/balance-chart";
import { PersonChart } from "@/components/analytics/person-chart";
import { PersonPicker } from "@/components/analytics/person-picker";
import { UsageChart } from "@/components/analytics/usage-chart";
import { YearLinks } from "@/components/analytics/view-links";
import { UrlTabs } from "@/components/ui/url-tabs";
import { EmptyState } from "@/components/leave/empty-state";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { getAnalyticsDeps, loadAnalytics } from "@/lib/analytics";
import { SCOPE_LABEL } from "@/lib/analytics/labels";
import { requireSession } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Analytics" };

const DESCRIPTION = {
  me: "How much of your own leave you took each month, and your balance over time.",
  team: "Leave taken by the people who report to you, and their balances over time.",
  org: "Leave taken across the organisation, and balances over time.",
} as const;

/**
 * TASK-048 (US-21) — leave usage by type and month, and balance trends, for exactly the people
 * this role may see (own / direct reports / organisation). The scope is derived from the session
 * and enforced again in SQL; `?view=` and `?year=` only choose among what the role may open.
 */
export default async function AnalyticsPage({ searchParams }: PageProps<"/analytics">) {
  const session = await requireSession();
  const { view: viewParam, year: yearParam, person: personParam } = await searchParams;
  const view = await loadAnalytics(
    session,
    { view: viewParam, year: yearParam, person: personParam },
    getAnalyticsDeps(),
  );

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6">
      <PageHeader title="Analytics" description={DESCRIPTION[view.scope]} />
      <UrlTabs
        path="/analytics"
        param="view"
        defaultInUrl
        tabs={view.availableScopes.map((s) => ({ id: s, label: SCOPE_LABEL[s] }))}
        current={view.scope}
        keep={{ year: String(view.year) }}
        label="Analytics view"
      >
        <YearLinks view={view} />
        <PersonPicker view={view} />
        {view.empty ? (
          <EmptyState
            icon={ChartColumn}
            title="Nothing to chart yet"
            description={
              view.scope === "me"
                ? "Once leave is approved or your balance changes, it shows up here."
                : view.people === 0
                  ? "There is nobody in this view yet."
                  : "Once leave is approved or balances change, it shows up here."
            }
          />
        ) : (
          <>
            <p className="text-sm wrap-anywhere text-muted-foreground">
              {view.person ? (
                <>
                  Showing <strong className="text-foreground">{view.person.name}</strong> (
                  {SCOPE_LABEL[view.scope]}: {view.members.length} people).
                </>
              ) : (
                <>
                  {SCOPE_LABEL[view.scope]}: {view.people} {view.people === 1 ? "person" : "people"}
                  .
                </>
              )}{" "}
              Only leave types that use a balance are shown — unpaid leave doesn&apos;t change a
              balance, so it isn&apos;t here.
            </p>
            <Card className="py-5">
              <CardContent className="px-5">
                <UsageChart view={view} />
              </CardContent>
            </Card>
            {view.scope !== "me" && !view.person && view.byPerson.length > 0 ? (
              <Card className="py-5">
                <CardContent className="px-5">
                  <PersonChart view={view} />
                </CardContent>
              </Card>
            ) : null}
            <Card className="py-5">
              <CardContent className="px-5">
                <BalanceChart view={view} />
              </CardContent>
            </Card>
          </>
        )}
      </UrlTabs>
    </div>
  );
}
