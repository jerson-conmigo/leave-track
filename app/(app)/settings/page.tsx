import type { Metadata } from "next";
import { SortControl } from "@/components/table/table-choice";
import type { TableNav } from "@/components/table/table-nav";
import { TableNotices, TablePagination } from "@/components/table/table-pagination";
import { PageHeader } from "@/components/layout/page-header";
import { SettingHistory } from "@/components/settings/setting-history";
import { SettingsForm } from "@/components/settings/settings-form";
import { requireRole } from "@/lib/auth/session";
import { parseTableParams, tableParams } from "@/lib/pagination/offset";
import { getHrSettings, getSettingsDeps, listSettingChanges } from "@/lib/settings";

export const metadata: Metadata = { title: "Settings" };

const SORT_OPTIONS = [
  { id: "when", label: "When" },
  { id: "setting", label: "Setting" },
  { id: "by", label: "By" },
];

export default async function SettingsPage({ searchParams }: PageProps<"/settings">) {
  const session = await requireRole("hr_admin");
  const request = parseTableParams(await searchParams, "settingChanges");
  const [{ values, isSet }, changes] = await Promise.all([
    getHrSettings(session, getSettingsDeps()),
    listSettingChanges(session, request, getSettingsDeps()),
  ]);
  const nav: TableNav = {
    name: "Setting changes",
    path: "/settings",
    hash: "#recent-changes",
    prefix: "",
    params: tableParams(request, "settingChanges", changes.anchor),
    sort: request.sort,
    dir: request.dir,
    size: request.size,
    options: SORT_OPTIONS,
  };

  return (
    <>
      <PageHeader
        title="Settings"
        description="Operational settings for everyone. A change applies to new proposals, sign-ins and requests only — nothing already in progress changes. Every change is recorded."
      />
      <SettingsForm values={values} isSet={isSet} />
      <SettingHistory
        changes={changes.items}
        nav={nav}
        before={
          <>
            <TableNotices nav={nav} request={request} result={changes} />
            {changes.total > 0 ? <SortControl nav={nav} /> : null}
          </>
        }
        after={changes.total > 0 ? <TablePagination nav={nav} result={changes} /> : null}
      />
    </>
  );
}
