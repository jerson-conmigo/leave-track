import type { Metadata } from "next";
import { SortControl } from "@/components/table/table-choice";
import type { TableNav } from "@/components/table/table-nav";
import { TableNotices, TablePagination } from "@/components/table/table-pagination";
import { PageHeader } from "@/components/layout/page-header";
import { SettingHistory } from "@/components/settings/setting-history";
import { SettingsForm } from "@/components/settings/settings-form";
import { UrlTabs } from "@/components/ui/url-tabs";
import { parseTab } from "@/lib/tabs";
import { requireRole } from "@/lib/auth/session";
import { parseTableParams, tableParams } from "@/lib/pagination/offset";
import { getHrSettings, getSettingsDeps, listSettingChanges } from "@/lib/settings";

export const metadata: Metadata = { title: "Settings" };

const SORT_OPTIONS = [
  { id: "when", label: "When" },
  { id: "setting", label: "Setting" },
  { id: "by", label: "By" },
];

const TABS = [
  { id: "settings", label: "Settings" },
  { id: "history", label: "Change history" },
] as const;

export default async function SettingsPage({ searchParams }: PageProps<"/settings">) {
  const session = await requireRole("hr_admin");
  // TASK-083: one tab at a time (`?tab=`); only the open tab is read.
  const raw = await searchParams;
  const tab = parseTab(raw.tab, TABS);

  let panel: React.ReactNode;
  if (tab === "settings") {
    const { values, isSet } = await getHrSettings(session, getSettingsDeps());
    panel = <SettingsForm values={values} isSet={isSet} />;
  } else {
    const request = parseTableParams(raw, "settingChanges");
    const changes = await listSettingChanges(session, request, getSettingsDeps());
    const nav: TableNav = {
      name: "Setting changes",
      path: "/settings",
      prefix: "",
      params: { tab: "history", ...tableParams(request, "settingChanges", changes.anchor) },
      sort: request.sort,
      dir: request.dir,
      size: request.size,
      options: SORT_OPTIONS,
    };
    panel = (
      <SettingHistory
        changes={changes.items}
        className=""
        nav={nav}
        before={
          <>
            <TableNotices nav={nav} request={request} result={changes} />
            {changes.total > 0 ? <SortControl nav={nav} /> : null}
          </>
        }
        after={changes.total > 0 ? <TablePagination nav={nav} result={changes} /> : null}
      />
    );
  }

  return (
    <>
      <PageHeader
        title="Settings"
        description="Operational settings for everyone. A change applies to new proposals, sign-ins and requests only — nothing already in progress changes. Every change is recorded."
      />
      <UrlTabs path="/settings" tabs={TABS} current={tab} label="Settings sections">
        {panel}
      </UrlTabs>
    </>
  );
}
