import type { Metadata } from "next";
import { SortControl } from "@/components/table/table-choice";
import type { TableNav } from "@/components/table/table-nav";
import { TableNotices, TablePagination } from "@/components/table/table-pagination";
import { UrlTabs } from "@/components/ui/url-tabs";
import { PageHeader } from "@/components/layout/page-header";
import { type DeclinedItem, DeclinedReview } from "@/components/resolutions/declined-review";
import { ResolutionQueue } from "@/components/resolutions/resolution-queue";
import { ResolutionTable } from "@/components/resolutions/resolution-table";
import { parseResolutionTab, RESOLUTION_TABS } from "@/components/resolutions/resolution-tabs";
import { requireRole } from "@/lib/auth/session";
import { repository } from "@/lib/data/repositories";
import { parseTableParams, tableParams } from "@/lib/pagination/offset";
import type { ResolutionView } from "@/lib/resolutions/types";

/**
 * TASK-033 — what the HR dialog needs for a declined resolution: the leave type id, the current
 * balance and accrual. Re-proposing splits the CURRENT deficit; a final decision splits the
 * deficit the proposal was about (the server clamps it to the current one).
 */
async function declinedItems(rows: ResolutionView[]): Promise<DeclinedItem[]> {
  return Promise.all(
    rows.map(async (r) => {
      const b = (await repository.getBalances(r.userId)).find(
        (x) => x.leaveType.name === r.leaveType,
      );
      const balance = b?.confirmed ?? 0;
      return {
        resolution: r,
        row: {
          userId: r.userId,
          userName: r.userName,
          leaveTypeId: b?.leaveType.id ?? "",
          leaveType: r.leaveType,
          balance,
          deficit: r.proposalNumber >= 2 ? r.deficit : Math.max(0, -balance),
          accrualPerMonth: b?.accrualPerMonth ?? 0,
        },
      };
    }),
  );
}

export const metadata: Metadata = { title: "Resolutions" };

const QUEUE_SORTS = [
  { id: "deficit", label: "Deficit" },
  { id: "employee", label: "Employee" },
  { id: "type", label: "Leave type" },
  { id: "accrual", label: "Accrual" },
];
const SORTS = [
  { id: "proposed", label: "Proposed" },
  { id: "employee", label: "Employee" },
  { id: "type", label: "Leave type" },
  { id: "status", label: "Status" },
  { id: "respond", label: "Respond by" },
];

/** TASK-032 (US-09) — HR's negative-balance resolution queues. HR Admins only. */
export default async function ResolutionsPage({ searchParams }: PageProps<"/resolutions">) {
  const session = await requireRole("hr_admin");
  const raw = await searchParams;
  const tab = parseResolutionTab(raw.tab);
  const label = RESOLUTION_TABS.find((t) => t.id === tab)!.label;

  // TASK-073: one numbered list, the open tab's. The other tabs are read only for their counts.
  const queueRequest = parseTableParams(tab === "needs" ? raw : {}, "resolutionQueue");
  const request = parseTableParams(tab === "needs" ? {} : raw, "resolutions");
  const group = tab === "needs" ? null : tab;
  const [queue, awaiting, declined, history] = await Promise.all([
    repository.listResolutionQueueTable(queueRequest),
    repository.listResolutionsTable(
      "awaiting",
      tab === "awaiting" ? request : parseTableParams({}, "resolutions"),
    ),
    repository.listResolutionsTable(
      "declined",
      tab === "declined" ? request : parseTableParams({}, "resolutions"),
    ),
    group === "history" ? repository.listResolutionsTable("history", request) : null,
  ]);
  const shown = group === "awaiting" ? awaiting : group === "declined" ? declined : history;
  const count = (p: { total: number; newer: number }) => p.total + p.newer;

  const result = tab === "needs" ? queue : shown!;
  const asked = tab === "needs" ? queueRequest : request;
  const nav: TableNav = {
    name: label,
    path: "/resolutions",
    prefix: "",
    params: {
      tab: tab === "needs" ? undefined : tab,
      ...(tab === "needs"
        ? tableParams(queueRequest, "resolutionQueue", queue.anchor)
        : tableParams(request, "resolutions", result.anchor)),
    },
    sort: asked.sort,
    dir: asked.dir,
    size: asked.size,
    options: tab === "needs" ? QUEUE_SORTS : SORTS,
  };

  return (
    <>
      <PageHeader
        title="Resolutions"
        description="Propose how negative balances are resolved: counted as unpaid leave, taken from future monthly leave, or both."
      />
      <UrlTabs
        path="/resolutions"
        tabs={RESOLUTION_TABS.map((t) => {
          const n = { needs: queue.total, awaiting: count(awaiting), declined: count(declined) }[
            t.id as "needs" | "awaiting" | "declined"
          ];
          return n === undefined ? t : { ...t, label: `${t.label} (${n})` };
        })}
        current={tab}
        label="Resolution queues"
      >
        <section aria-label={label} className="flex flex-col gap-4">
          <TableNotices nav={nav} request={asked} result={result} />
          {/* Declined proposals are cards to review, newest first: no sorting. */}
          {tab !== "declined" && result.total > 0 ? <SortControl nav={nav} /> : null}
          {tab === "needs" ? (
            <ResolutionQueue rows={queue.items} currentUserId={session.userId} nav={nav} />
          ) : tab === "declined" ? (
            <DeclinedReview
              items={await declinedItems(declined.items)}
              currentUserId={session.userId}
            />
          ) : (
            <ResolutionTable
              resolutions={shown!.items}
              label={label}
              empty={
                tab === "awaiting"
                  ? "No proposals awaiting a response"
                  : "No closed resolutions yet"
              }
              nav={nav}
            />
          )}
          {result.total > 0 ? <TablePagination nav={nav} result={result} /> : null}
        </section>
      </UrlTabs>
    </>
  );
}
